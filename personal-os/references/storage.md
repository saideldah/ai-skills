# Private record and handoff

The user's private local JSON file is authoritative. For a new plan, offer `~/.personal-os/record.json`. Confirm the destination before saving. Keep the record, exports and backups outside the skill, project, version control, shared folders and cloud sync. The JSON is plain text and may contain images, health observations and finances. Minimize sensitive details. Do not send them to external services or include them in logs. The user can omit a dimension or track it privately.

## Schema v1

The [dashboard](../assets/templates/dashboard.html) contains the executable schema in the script with ID `model`. Its `fields`, `choices` and `validateItem` define supported fields, enums and required values. The [local helper](../scripts/record.cjs) uses the same validator. Use this example as a shape, never as user data.

```json
{
  "version": 1,
  "id": "my-plan",
  "history": [
    {
      "id": "r1",
      "at": "2027-01-03T10:00:00Z",
      "changes": [
        {"id":"v1","type":"vision","title":"Time to teach and explore","state":"confirmed"},
        {"id":"d1","type":"dimension","title":"Learning","state":"confirmed","rating":4,"desired":8},
        {"id":"a1","type":"aspiration","title":"Teach outdoors","state":"draft","parent":"v1","dimension":"d1"}
      ]
    }
  ]
}
```

- **Identity and history** — Use stable IDs of 1–80 letters, digits, underscores or hyphens. Generate a unique plan ID and revision ID. Each revision has an ISO timestamp and a nonempty array of full replacement records. Apply in array order. The latest record for each ID is current. Keep previous versions intact. Never change an ID's type. A revision can update several related records together.
- **Every item** — Supply `id`, `type`, `title` and `state` (`draft`, `assumption`, `confirmed`, `archived`). Optional fields include `notes`, `source`, `parent` ID, `dimension` ID, `depends` array of IDs and `status` (Not started, On track, Needs attention, At risk, Completed). Omit unknown fields. Use local YYYY-MM-DD dates, HH:MM times and numeric values. Do not use zero for unknowns.
- **Planning chain** — Link each child to the preceding type with `parent`. Confirm parents before children. Use `dimension` on aspirations and inherit it down the chain. Cross-link prerequisites with `depends`. Use a separate `protected` block for time that matters in its own right.
- **Measures** — Record a baseline, target and unit on the goal. Append a `metric` per observation date with the goal as parent and numeric `amount` in the same unit. Update an existing observation by ID for corrections. A changed target keeps its previous version. For a changed unit, start a new series.
- **Other records** — Use separate IDs for values, capacity, habits, daily entries, financial goals, money, lifestyle observations, reviews, decisions, risks and reflections. Attach relevant parent IDs. Record decisions with assumptions, alternatives, expected outcome and later assessment. Keep a proposed change as a separate draft decision linked to the active record. Only replace the confirmed record after approval.

| Types | Additional fields |
| --- | --- |
| vision | success, lifestyle, work, finances, health, relationships, boundaries, tradeoffs |
| dimension, value, aspiration | rating and desired (0–10), purpose, risks, local image on aspiration |
| ten → five → three | date, baseline, target, unit, evidence |
| priority → objective → result | rank, impact, effort, stop on priority. Purpose, date, baseline, target, unit, leading, lagging, risks, next on objective. Date, baseline, target, unit, evidence on result |
| quarter → project → month → week → action | date, hours, evidence through week. Quarter adds baseline, target, unit, risks, stop, nextReview. Action uses date, start, end, rank, energy |
| protected, idealDay, capacity | start, end, date for protected. Capacity uses date, mode, minutes, energy, boundaries |
| scenario, decision, risk, reflection, review | Use the editor's named fields. Review uses date, cadence, evidence, enjoyment, obstacles, next, nextReview |
| habit, habitLog | days per week (1–7), then parent, date and entry (Done, Rest, Missed) |
| financialGoal, money, metric, activity | category, date, unit, amount for observations. Financial goals use baseline and target. Metrics use parent, date and amount |

## Save and resume

1. Read the approved source and its latest revision. Compare imported facts by date, unit, parent and meaning, even if IDs differ. Resolve ambiguity before adding. Never copy a confidential document wholesale. If an external source conflicts, show both values and ask which applies.
2. Show the proposed changes and implications. Confirm important decisions. Keep proposals separate from approved records. Archive only after reviewing connected items. Archiving hides an item but retains its history. For a request to erase sensitive content, explain that history and copies also contain it and obtain explicit permission before any deletion.
3. Validate links, states, dates, duplicates and the latest revision before saving. For a new record, create a private file. If the user begins in the dashboard, import the first export into the private directory. For updates, re-read the current revision, append a single change set and verify the saved result. Use the helper below when available. If validation or writing fails, preserve the original and report the problem.
4. For a dashboard export, accept only the same plan with the entire existing history as its prefix. For older or diverging copies, retain both files. Compare changes since their common revision by ID. Ask about conflicting edits, preserve nonconflicting facts and append a reconciled revision to the chosen source. Never silently replace the source.
5. Without file access, give the user a copyable JSON record or a change set with the base revision. Ask them to retain the latest export and provide it next time. If you have only a partial record, label the update as a proposed patch. Do not claim persistence.

## Optional local helper

With Node.js 18 or newer, run the packaged helper from the skill folder. Pass private JSON via standard input, never as shell arguments. These commands use the default path. To use a different local file, add the approved absolute path after the operation. Its parent directory must already exist and be private.

```sh
node scripts/record.cjs check
node scripts/record.cjs create < /private/initial-items.json
node scripts/record.cjs apply < /private/update.json
node scripts/record.cjs import < /private/export.json
```

Create takes an array of complete items. Apply takes an object with `id` and `revision` from check and a `changes` array. Import takes a complete dashboard export. Create and first import can initialize the default directory. The helper validates the history, uses a temporary lock directory and publishes the file atomically. Use a single writer. If a lock exists, check for an active operation and recover any interrupted write before retrying. Verify the returned plan ID and revision.

On macOS and Linux, the helper creates directories with mode `0700` and files with mode `0600`. It refuses writes to shared destinations, linked files and Git repositories. On Windows, verify the directory's access permissions before saving. The helper cannot determine whether a folder syncs to a cloud service. Check the location with the user.
