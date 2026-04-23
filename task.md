# Message Parsing Specification

## Goal

Parse a structured plain-text message and extract key patient information into JSON.

## Input Format

- Message is divided into segments separated by newline (`\n`)
- Each segment starts with a 3-letter code (e.g., MSG, EVT, PRS, DET)
- Fields are separated by `|`
- Components within fields are separated by `^`

## Relevant Segments

- PRS: contains patient information
- DET: contains diagnosis information

## Required Fields

### From PRS segment:

- Patient Name (format: Last^First^Middle)
- Date of Birth (format: YYYYMMDD)

### From DET segment:

- Admitting Diagnosis (string)

## Output Format

```json
{
  "fullName": {
    "lastName": "string",
    "firstName": "string",
    "middleName": "string | null"
  },
  "dateOfBirth": "YYYY-MM-DD",
  "primaryCondition": "string"
}
```

## Validation Rules

- PRS segment must exist
- DET segment must exist
- Patient name must include at least last and first name
- Date of birth must be valid and formatted as YYYYMMDD
- Output DOB must be formatted as YYYY-MM-DD

## Assumptions

- Only one PRS and one DET segment exist
- Field order is fixed
- Missing fields may be empty
- Middle name may be missing

## Error Handling

- Missing required segments → throw error
- Missing required fields → throw error
- Invalid DOB format → throw error
- Return clear, descriptive error messages

## Non-Goals

- No database integration
- No support for multiple patients per message
- No advanced parsing beyond specified segments
