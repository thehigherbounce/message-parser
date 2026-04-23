import { ParseError } from "../errors/parse-error.js";
import type { ParsedMessage } from "../types/parsed-message.js";

export function parseMessage(input: string): ParsedMessage {
  if (typeof input !== "string" || input.trim() === "") {
    throw new ParseError("Input message must be a non-empty string.");
  }

  const segments = input
    .split("\n")
    .map((segment) => segment.trim())
    .filter(Boolean);

  const prsSegment = segments.find((segment) => segment.split("|")[0] === "PRS");
  if (!prsSegment) {
    throw new ParseError("Missing required PRS segment.");
  }

  const detSegment = segments.find((segment) => segment.split("|")[0] === "DET");
  if (!detSegment) {
    throw new ParseError("Missing required DET segment.");
  }

  const [, patientName = "", dob = ""] = prsSegment.split("|");
  const [lastName = "", firstName = "", middleName = ""] = patientName.split("^");

  if (lastName.trim() === "" || firstName.trim() === "") {
    throw new ParseError("Missing or incomplete patient name.");
  }

  if (dob.trim() === "") {
    throw new ParseError("Missing date of birth.");
  }

  const dateOfBirth = formatDateOfBirth(dob.trim());
  const [, diagnosis = ""] = detSegment.split("|");

  if (diagnosis.trim() === "") {
    throw new ParseError("Missing admitting diagnosis.");
  }

  return {
    fullName: {
      lastName: lastName.trim(),
      firstName: firstName.trim(),
      middleName: middleName.trim() === "" ? null : middleName.trim()
    },
    dateOfBirth,
    primaryCondition: diagnosis.trim()
  };
}

function formatDateOfBirth(value: string): string {
  if (!/^\d{8}$/.test(value)) {
    throw new ParseError("Invalid date of birth format. Expected YYYYMMDD.");
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6));
  const day = Number(value.slice(6, 8));
  const date = new Date(Date.UTC(year, month - 1, day));

  const isValidFormatDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isValidFormatDate) {
    throw new ParseError("Invalid date of birth value.");
  }

  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}
