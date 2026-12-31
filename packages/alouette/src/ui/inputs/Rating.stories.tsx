import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { Form } from "../forms/Form";
import { FormField } from "../forms/FormField";
import { FormItem } from "../forms/FormItem";
import { FormSubmitButton } from "../forms/FormSubmitButton";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { Rating, type RatingProps } from "./Rating";

type ThisStory = StoryObj<typeof Rating>;

export default {
  title: "alouette/Inputs/Rating",
  component: Rating,
  parameters: {
    componentSubtitle:
      "Asks for a score, as a row of stars. RatingDisplay shows one that cannot be changed.",
  },
  argTypes: {
    max: { control: "number" },
    allowClear: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof Rating>;

export const RatingPreviewStory: ThisStory = {
  name: "Rating Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { defaultValue: 3, "aria-label": "Your score" },
  render: (args) => <Rating {...args} />,
};

function RatingFormItem({
  error,
  ...props
}: RatingProps & { error?: string }): ReactNode {
  return (
    <FormItem
      required
      label="Documentation"
      details="How easily you found what you were looking for."
      error={error}
      render={({ labelId, describedBy, invalid, required }) => (
        <Rating
          {...props}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-required={required}
          invalid={invalid}
        />
      )}
    />
  );
}

export const RatingVariantsStory: ThisStory = {
  name: "Rating Variants",
  render: () => (
    <Story>
      <Story.Section title="Value">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="None">
            <Rating aria-label="No score" />
          </StoryGrid.Col>
          <StoryGrid.Col title="1">
            <Rating aria-label="Lowest score" defaultValue={1} />
          </StoryGrid.Col>
          <StoryGrid.Col title="3">
            <Rating aria-label="Middle score" defaultValue={3} />
          </StoryGrid.Col>
          <StoryGrid.Col title="5">
            <Rating aria-label="Highest score" defaultValue={5} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accents">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="warning">
            <Rating aria-label="Warning" accent="warning" defaultValue={3} />
          </StoryGrid.Col>
          <StoryGrid.Col title="success">
            <Rating aria-label="Success" accent="success" defaultValue={3} />
          </StoryGrid.Col>
          <StoryGrid.Col title="info">
            <Rating aria-label="Info" accent="info" defaultValue={3} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Disabled">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="None">
            <Rating disabled aria-label="Disabled, no score" />
          </StoryGrid.Col>
          <StoryGrid.Col title="3">
            <Rating disabled aria-label="Disabled, scored" defaultValue={3} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="In a FormItem">
        <StoryGrid.Row flexWrap>
          <RatingFormItem defaultValue={4} />
          <RatingFormItem error="Give a score to continue." />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Density">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="comfortable">
            <Rating aria-label="Comfortable" defaultValue={3} />
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <Rating aria-label="Compact" defaultValue={3} />
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Maximum">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="3">
            <Rating aria-label="Out of 3" max={3} defaultValue={2} />
          </StoryGrid.Col>
          <StoryGrid.Col title="10">
            <Rating aria-label="Out of 10" max={10} defaultValue={7} />
          </StoryGrid.Col>
          <StoryGrid.Col title="10, in a 320px frame">
            <View className="w-[320px]">
              <Rating
                aria-label="Out of 10, wrapped"
                max={10}
                defaultValue={7}
              />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

const readScores = (group: HTMLElement): string[] =>
  within(group)
    .getAllByRole("radio")
    .filter((star) => star.getAttribute("aria-checked") === "true")
    .map((star) => star.getAttribute("aria-label") ?? "");

/** The layers fading over the outlined star: the preview, then the fill. */
function readFilledStars(group: HTMLElement): number {
  return within(group)
    .getAllByRole("radio")
    .filter((star) => {
      const fill = [...star.querySelectorAll("svg")].at(-1)?.parentElement;
      return fill && getComputedStyle(fill).opacity === "1";
    }).length;
}

const onScoreChange = fn();

export const RatingTestsStory: ThisStory = {
  name: "Rating Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <Rating aria-label="Score" onValueChange={onScoreChange} />
      </Story.Section>
      <Story.Section title="Clearable">
        <Rating allowClear aria-label="Clearable score" defaultValue={2} />
      </Story.Section>
      <Story.Section title="Disabled">
        <Rating disabled aria-label="Disabled score" defaultValue={2} />
      </Story.Section>
      <Story.Section title="Translated">
        <Rating
          aria-label="Note"
          getItemLabel={(value, max) => `${value} sur ${max}`}
        />
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <Rating aria-label="Compact score" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onScoreChange.mockClear();
    const canvas = within(canvasElement);
    const score = canvas.getByRole("radiogroup", { name: "Score" });
    const stars = within(score).getAllByRole("radio");

    await expect(stars.map((star) => star.getAttribute("aria-label"))).toEqual([
      "1 of 5",
      "2 of 5",
      "3 of 5",
      "4 of 5",
      "5 of 5",
    ]);
    await expect(readScores(score)).toEqual([]);
    await expect(readFilledStars(score)).toBe(0);

    // One radio is checked, and every star up to it is filled.
    await userEvent.click(within(score).getByRole("radio", { name: "4 of 5" }));
    await waitFor(() => expect(readScores(score)).toEqual(["4 of 5"]));
    await waitFor(() => expect(readFilledStars(score)).toBe(4));
    await expect(onScoreChange).toHaveBeenLastCalledWith(4);

    // Without `allowClear`, the current score stays.
    await userEvent.click(within(score).getByRole("radio", { name: "4 of 5" }));
    await expect(readScores(score)).toEqual(["4 of 5"]);
    await expect(onScoreChange).toHaveBeenCalledTimes(1);

    const clearable = canvas.getByRole("radiogroup", {
      name: "Clearable score",
    });
    const second = within(clearable).getByRole("radio", { name: "2 of 5" });
    await userEvent.click(second);
    await waitFor(() => expect(readScores(clearable)).toEqual([]));
    await waitFor(() => expect(readFilledStars(clearable)).toBe(0));
    await userEvent.click(second);
    await waitFor(() => expect(readScores(clearable)).toEqual(["2 of 5"]));

    const disabled = canvas.getByRole("radiogroup", { name: "Disabled score" });
    const third = within(disabled).getByRole("radio", { name: "3 of 5" });
    await expect(third).toHaveAttribute("aria-disabled", "true");
    third.click();
    await expect(readScores(disabled)).toEqual(["2 of 5"]);

    const note = canvas.getByRole("radiogroup", { name: "Note" });
    await expect(
      within(note).getByRole("radio", { name: "3 sur 5" }),
    ).toBeInTheDocument();
  },
};

export const RatingGeometryTestsStory: ThisStory = {
  name: "Rating Geometry Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Densities">
        <DensityScope density="comfortable">
          <Rating aria-label="Comfortable" />
        </DensityScope>
        <DensityScope density="compact">
          <Rating aria-label="Compact" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const assertTargets = async (name: string, size: number): Promise<void> => {
      const group = canvas.getByRole("radiogroup", { name });
      await expect(group.getBoundingClientRect().height).toBe(size);
      for (const star of within(group).getAllByRole("radio")) {
        const target = star.getBoundingClientRect();
        await expect(target.width).toBe(size);
        await expect(target.height).toBe(size);
        // The ring is drawn around the star, inside its own target, so it
        // never reaches a neighbor.
        star.focus();
        await expect(getComputedStyle(star).outlineWidth).toBe("0px");
        const ringed = star.firstElementChild;
        if (!ringed) throw new Error("No star in the target");
        const { outlineWidth, outlineOffset } = getComputedStyle(ringed);
        await expect(outlineWidth).toBe("2px");
        const reach =
          Number.parseFloat(outlineWidth) + Number.parseFloat(outlineOffset);
        await expect(
          ringed.getBoundingClientRect().width + 2 * reach,
        ).toBeLessThanOrEqual(target.width);
        star.blur();
      }
    };
    await assertTargets("Comfortable", 44);
    await assertTargets("Compact", 36);
  },
};

export const RatingKeyboardTestsStory: ThisStory = {
  name: "Rating Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="One Tab stop, arrows inside">
        <View className="items-start gap-xs">
          <Button text="Before" />
          <Rating allowClear aria-label="Score" defaultValue={2} />
          <Button text="After" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const score = canvas.getByRole("radiogroup", { name: "Score" });
    const getStar = (name: string): HTMLElement =>
      within(score).getByRole("radio", { name });

    // The group is one Tab stop, on the current score.
    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    await expect(getStar("2 of 5")).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });

    // The arrows move the score with the focus, and wrap.
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(readScores(score)).toEqual(["1 of 5"]));
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(readScores(score)).toEqual(["5 of 5"]));
    await userEvent.keyboard("{ArrowRight}");
    await expect(getStar("1 of 5")).toHaveFocus();

    // Space on the current score clears it, as a press does, and keeps the
    // focus on its star.
    await waitFor(() => expect(readScores(score)).toEqual(["1 of 5"]));
    await userEvent.keyboard(" ");
    await waitFor(() => expect(readScores(score)).toEqual([]));
    await expect(getStar("1 of 5")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(readScores(score)).toEqual(["3 of 5"]));
    await waitFor(() => expect(readFilledStars(score)).toBe(3));
  },
};

interface ReviewValues {
  score: number | null;
}

const onReviewSubmit = fn();

export const RatingFormTestsStory: ThisStory = {
  name: "Rating Form Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Required">
        <Form<ReviewValues>
          defaultValues={{ score: null }}
          render={({ control, submit, submission }) => (
            <View className="items-start gap-l">
              <FormField
                required="Give a score to continue."
                control={control}
                name="score"
                label="Documentation"
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <Rating
                    value={field.value}
                    aria-labelledby={labelId}
                    aria-describedby={describedBy}
                    aria-required={required}
                    invalid={invalid}
                    onValueChange={field.onChange}
                  />
                )}
              />
              <FormSubmitButton
                expectedDurationMs={1000}
                label="Send"
                errorToMessage={() => "Please fix the errors above."}
                submission={submission}
                onPress={submit}
              />
            </View>
          )}
          onSubmit={(values) => {
            onReviewSubmit(values);
          }}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onReviewSubmit.mockClear();
    const canvas = within(canvasElement);
    const group = canvas.getByRole("radiogroup", { name: "Documentation" });
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(group).toHaveAttribute("aria-invalid", "false");

    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    const message = await canvas.findByText("Give a score to continue.");
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAttribute("aria-describedby", message.id);

    await userEvent.click(within(group).getByRole("radio", { name: "4 of 5" }));
    await waitFor(() => expect(group).toHaveAttribute("aria-invalid", "false"));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(onReviewSubmit).toHaveBeenCalledWith({ score: 4 }),
    );
  },
};
