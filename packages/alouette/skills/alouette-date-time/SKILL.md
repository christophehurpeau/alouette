---
name: alouette-date-time
description: >
  Take a date, a period or a time of day from the user: InputDate,
  InputDateRange and InputTime are form fields; Calendar, RangeCalendar and
  TimePicker are the same pickers always in view. Values are strings, never
  Date objects. Load when adding a date picker, a calendar, a date range or
  period filter, a time picker, a birthday, booking or scheduling field, or
  before installing a date picker library.
sources:
  - packages/alouette/src/ui/inputs/date-time/InputDate.shared.ts
  - packages/alouette/src/ui/inputs/date-time/InputDate.tsx
  - packages/alouette/src/ui/inputs/date-time/InputDate.web.tsx
  - packages/alouette/src/ui/inputs/date-time/InputDate.stories.tsx
  - packages/alouette/src/ui/inputs/date-time/InputDateRange.tsx
  - packages/alouette/src/ui/inputs/date-time/InputTime.shared.ts
  - packages/alouette/src/ui/inputs/date-time/InputTime.tsx
  - packages/alouette/src/ui/inputs/date-time/InputTime.web.tsx
  - packages/alouette/src/ui/inputs/date-time/Calendar.tsx
  - packages/alouette/src/ui/inputs/date-time/CalendarView.tsx
  - packages/alouette/src/ui/inputs/date-time/RangeCalendar.tsx
  - packages/alouette/src/ui/inputs/date-time/TimePicker.tsx
  - packages/alouette/src/ui/inputs/date-time/pickerField.shared.ts
  - packages/alouette/src/ui/inputs/date-time/useTextDraft.ts
  - packages/alouette/src/ui/inputs/date-time/isoDate.ts
  - packages/alouette/src/ui/inputs/date-time/dateRange.ts
  - packages/alouette/src/ui/inputs/date-time/dateText.ts
  - packages/alouette/src/ui/inputs/date-time/timeText.ts
---

# alouette: dates and times

```tsx
import { InputDate, InputDateRange, InputTime } from "alouette";

<InputDate locale={locale} aria-label="Due date" value={dueDate} onValueChange={setDueDate} />
<InputDateRange locale={locale} aria-label="Stay" value={stay} onValueChange={setStay} />
<InputTime locale={locale} minuteStep={5} aria-label="Start time" value={startTime} onValueChange={setStartTime} />
```

## Values

| component                         | value                                      |
| --------------------------------- | ------------------------------------------ |
| `InputDate`, `Calendar`           | `"2026-12-27"`                             |
| `InputDateRange`, `RangeCalendar` | `{ start, end }`, both days included       |
| `InputTime`, `TimePicker`         | `"14:30"`, over 24 hours whatever is shown |

An empty field is `null`; `undefined` leaves it uncontrolled. A range is
reported once both days are picked, never half of it. Send the string to the
API as it is.

`locale` is required: it orders the digits and names the months, and the
runtime's own would differ between the server and the browser. Every default
label is English, so pass the app's: `openLabel`, `previousMonthLabel`,
`nextMonthLabel`, `chooseYearLabel`, `clearLabel`, `doneLabel`, `hoursLabel`,
`minutesLabel`, `periodLabel`, and `placeholder` (`JJ/MM/AAAA`).

`weekStartsOn` is Monday unless set (0 is Sunday): the locale does not decide
it. Pass `today` to a `Calendar` rendered on a server.

## What can be chosen

`min` and `max` are included. `isDateDisabled` excludes days between them; a
range may span such a day, not end on it.

`minuteStep` is required: 1 where the exact minute matters (a train, a log), 5
or 15 for an appointment. On native no other minute can be chosen; on web one
can still be typed.

`clearable` adds a "Clear" press to the panel. Set it on an optional field: on
native, and on `InputDateRange`, there is no text to erase.

## In a form

On web, a text that is no date (`31/02/2026`), or one out of bounds, stays in
the field over a `null` value: without `onTextErrorChange`, an optional date
would be submitted empty.

```tsx
const dueDateError = useRef<PickerTextError | null>(null);

<FormField
  control={control}
  name="dueDate"
  label="Due date"
  validate={() => dueDateError.current === null || "Enter a valid date."}
  render={({ field, labelId, describedBy, invalid, required }) => (
    <InputDate
      ref={field.ref}
      locale={locale}
      value={field.value}
      invalid={invalid}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-required={required}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
      onTextErrorChange={(error) => {
        dueDateError.current = error;
      }}
    />
  )}
/>;
```

`InputTime` takes the same wiring. `InputDateRange` is never typed in, so it
needs neither `onTextErrorChange` nor this `validate`. The default value of the field is `null`.

## Common Mistakes

### HIGH A Date for a calendar day

Wrong:

```tsx
<InputDate
  value={dueDate.toISOString().slice(0, 10)}
  onValueChange={(value) => setDueDate(new Date(value))}
/>
```

Correct:

```tsx
<InputDate locale={locale} value={dueDate} onValueChange={setDueDate} />
```

A `Date` is an instant: `new Date("2026-12-27")` is midnight UTC, the 26th in
New York. Keep the string in the state, the form and the API.

### MEDIUM Two InputDate for a period

Wrong:

```tsx
<InputDate locale={locale} value={start} onValueChange={setStart} />
<InputDate locale={locale} value={end} onValueChange={setEnd} />
```

Correct:

```tsx
<InputDateRange locale={locale} value={period} onValueChange={setPeriod} />
```

Two fields let the end come before the start.
