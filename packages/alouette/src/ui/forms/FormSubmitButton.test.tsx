import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { Controller } from "react-hook-form";
import type { ButtonProps } from "../actions/Button";
import type { CollapsibleErrorMessageProps } from "../actions/CollapsibleErrorMessage";
import { Form, FormValidationError } from "./Form.tsx";
import { FormSubmitButton } from "./FormSubmitButton.tsx";

const { states } = vi.hoisted(() => ({ states: [] as ButtonProps["state"][] }));

vi.mock("../actions/Button", () => ({
  Button: ({ text, action, state: stateProp, onPress }: ButtonProps) => {
    const state = action?.state ?? stateProp;
    const press = action?.press ?? onPress;
    states.push(state);
    return (
      <button
        type="button"
        data-state={state}
        onClick={() => press?.({} as never)}
      >
        {text}
      </button>
    );
  },
}));

vi.mock("../actions/CollapsibleErrorMessage", () => ({
  CollapsibleErrorMessage: ({
    error,
    errorToMessage,
  }: CollapsibleErrorMessageProps) =>
    error ? <div role="alert">{errorToMessage(error)}</div> : null,
}));

vi.mock("../primitives/View", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

afterEach(() => {
  cleanup();
  states.length = 0;
  vi.restoreAllMocks();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function Demo({
  onSubmit,
  validate,
}: {
  onSubmit: () => Promise<void>;
  validate?: () => Promise<string | true>;
}): ReactNode {
  return (
    <Form
      defaultValues={{ email: "" }}
      render={({ control, submit, submission }) => (
        <>
          <Controller
            control={control}
            name="email"
            rules={{ required: "Email is required.", validate }}
            render={({ field, fieldState }) => (
              <>
                <input {...field} aria-label="Email" />
                {fieldState.error?.message}
              </>
            )}
          />
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Submit"
            submission={submission}
            errorToMessage={(error) =>
              error instanceof FormValidationError
                ? "Please fix the errors above."
                : String(error)
            }
            onPress={submit}
          />
        </>
      )}
      onSubmit={onSubmit}
    />
  );
}

it("shows field errors without ever rendering a loader for an empty required field", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const onSubmit = vi.fn(async () => {});
  render(<Demo onSubmit={onSubmit} />);

  fireEvent.click(screen.getByRole("button"));

  await screen.findByText("Email is required.");
  await screen.findByText("Please fix the errors above.");
  expect(onSubmit).not.toHaveBeenCalled();
  expect(states).not.toContain("loading");
});

it("loads during async validation and submission, then retains the success state", async () => {
  const validation = deferred<true>();
  const submission = deferred<undefined>();
  const validate = vi.fn(() => validation.promise);
  const onSubmit = vi.fn(() => submission.promise);
  render(<Demo validate={validate} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.click(screen.getByRole("button"));

  await waitFor(() => {
    expect(validate).toHaveBeenCalled();
  });
  await waitFor(() => {
    expect(screen.getByRole("button").dataset.state).toBe("loading");
  });
  expect(onSubmit).not.toHaveBeenCalled();

  await act(async () => {
    validation.resolve(true);
    await Promise.resolve();
  });
  expect(screen.getByRole("button").dataset.state).toBe("loading");
  fireEvent.click(screen.getByRole("button"));
  expect(onSubmit).toHaveBeenCalledTimes(1);

  await act(async () => {
    submission.resolve(undefined);
    await Promise.resolve();
  });
  expect(screen.getByRole("button").dataset.state).toBe("success");
});

it("shows a loader for pending async validation even when it fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const validation = deferred<string>();
  const validate = vi.fn(() => validation.promise);
  const onSubmit = vi.fn(async () => {});
  render(<Demo validate={validate} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "invalid" },
  });
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => {
    expect(validate).toHaveBeenCalled();
  });
  await waitFor(() => {
    expect(screen.getByRole("button").dataset.state).toBe("loading");
  });
  await act(async () => {
    validation.resolve("Invalid email.");
    await Promise.resolve();
  });

  expect(screen.getByText("Invalid email.")).toBeTruthy();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByRole("button").dataset.state).toBe("failed");
});

it("still displays submission failures after loading", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const submission = deferred<undefined>();
  render(<Demo onSubmit={() => submission.promise} />);
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "ada@example.com" },
  });
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => {
    expect(screen.getByRole("button").dataset.state).toBe("loading");
  });
  await act(async () => {
    submission.reject(new Error("Server unavailable."));
    await Promise.resolve();
  });

  expect(screen.getByRole("button").dataset.state).toBe("failed");
  expect(screen.getByRole("alert").textContent).toContain(
    "Server unavailable.",
  );
});

function SubmittedElsewhere({
  onSubmit,
  onPress,
  followsForm = true,
  onRejection,
}: {
  onSubmit: () => Promise<void>;
  onPress?: () => void;
  followsForm?: boolean;
  onRejection?: (requestSubmit: () => void) => void;
}): ReactNode {
  return (
    <Form
      defaultValues={{ email: "ada@example.com" }}
      render={({ submit, requestSubmit, submission }) => (
        <>
          <button
            type="button"
            onClick={() => {
              if (onRejection === undefined) {
                requestSubmit();
                return;
              }
              submit().catch(() => {
                onRejection(requestSubmit);
              });
            }}
          >
            Elsewhere
          </button>
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Submit"
            submission={followsForm ? submission : undefined}
            errorToMessage={String}
            onPress={() => {
              onPress?.();
              return submit();
            }}
          />
        </>
      )}
      onSubmit={onSubmit}
    />
  );
}

function submitButton(): HTMLElement {
  return screen.getByRole("button", { name: "Submit" });
}

function submitElsewhere(): void {
  fireEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
}

it("shows a submission started by a call of submit, without calling onPress", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const submission = deferred<undefined>();
  const onPress = vi.fn();
  render(
    <SubmittedElsewhere
      onSubmit={() => submission.promise}
      onPress={onPress}
    />,
  );

  submitElsewhere();
  await waitFor(() => {
    expect(submitButton().dataset.state).toBe("loading");
  });
  expect(onPress).not.toHaveBeenCalled();

  await act(async () => {
    submission.reject(new Error("Server unavailable."));
    await Promise.resolve();
  });
  expect(submitButton().dataset.state).toBe("failed");
  expect(screen.getByRole("alert").textContent).toContain(
    "Server unavailable.",
  );
});

it("submits once while a submission is pending, whatever starts the second", async () => {
  const submission = deferred<undefined>();
  const onSubmit = vi.fn(() => submission.promise);
  render(<SubmittedElsewhere onSubmit={onSubmit} />);

  submitElsewhere();
  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  submitElsewhere();
  fireEvent.click(submitButton());
  await act(async () => {
    submission.resolve(undefined);
    await Promise.resolve();
  });
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(submitButton().dataset.state).toBe("success");
});

it("starts a new submission from the rejection handler of the previous one", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const first = deferred<undefined>();
  const second = deferred<undefined>();
  const onSubmit = vi
    .fn<() => Promise<undefined>>()
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);
  const retried = vi.fn();
  render(
    <SubmittedElsewhere
      onSubmit={onSubmit}
      onRejection={(requestSubmit) => {
        if (retried.mock.calls.length > 0) return;
        retried();
        requestSubmit();
      }}
    />,
  );

  submitElsewhere();
  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  await act(async () => {
    first.reject(new Error("Server unavailable."));
    await Promise.resolve();
  });
  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });
  await act(async () => {
    second.resolve(undefined);
    await Promise.resolve();
  });
  expect(submitButton().dataset.state).toBe("success");
});

it("shows only its own presses without the form's submission", async () => {
  const submission = deferred<undefined>();
  render(
    <SubmittedElsewhere
      followsForm={false}
      onSubmit={() => submission.promise}
    />,
  );

  submitElsewhere();
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });
  expect(states).not.toContain("loading");

  fireEvent.click(submitButton());
  await waitFor(() => {
    expect(submitButton().dataset.state).toBe("loading");
  });
  await act(async () => {
    submission.resolve(undefined);
    await Promise.resolve();
  });
  expect(submitButton().dataset.state).toBe("success");
});
