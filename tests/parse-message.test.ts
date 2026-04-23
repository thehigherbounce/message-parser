import { describe, expect, it } from "vitest";

import { parseMessage } from "../src/parser/parse-message.js";

describe("parseMessage", () => {
  it("parses a valid message into the expected patient JSON", () => {
    const input = [
      "MSG|20240418|A01",
      "EVT|ADT",
      "PRS|Doe^Jane^Ann|19800102",
      "DET|Essential hypertension"
    ].join("\n");

    expect(parseMessage(input)).toEqual({
      fullName: {
        lastName: "Doe",
        firstName: "Jane",
        middleName: "Ann"
      },
      dateOfBirth: "1980-01-02",
      primaryCondition: "Essential hypertension"
    });
  });

  it("sets middleName to null when the PRS name omits a middle component", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe^Jane|19800102",
      "DET|Essential hypertension"
    ].join("\n");

    expect(parseMessage(input)).toEqual({
      fullName: {
        lastName: "Doe",
        firstName: "Jane",
        middleName: null
      },
      dateOfBirth: "1980-01-02",
      primaryCondition: "Essential hypertension"
    });
  });

  it("ignores unrelated segments while parsing the required PRS and DET segments", () => {
    const input = [
      "MSG|20240418|A01",
      "NTE|This segment is not relevant",
      "PRS|Doe^Jane^Ann|19800102",
      "AL1|Peanuts",
      "DET|Essential hypertension",
      "ZZZ|extra|values"
    ].join("\n");

    expect(parseMessage(input)).toEqual({
      fullName: {
        lastName: "Doe",
        firstName: "Jane",
        middleName: "Ann"
      },
      dateOfBirth: "1980-01-02",
      primaryCondition: "Essential hypertension"
    });
  });

  it("throws a descriptive error when the PRS segment is missing", () => {
    const input = [
      "MSG|20240418|A01",
      "EVT|ADT",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/PRS/i);
  });

  it("throws a descriptive error when the DET segment is missing", () => {
    const input = [
      "MSG|20240418|A01",
      "EVT|ADT",
      "PRS|Doe^Jane^Ann|19800102"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/DET/i);
  });

  it("throws a descriptive error when the patient name is missing", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS||19800102",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/patient name/i);
  });

  it("throws a descriptive error when the patient name does not include a first name", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe|19800102",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/patient name/i);
  });

  it("throws a descriptive error when the date of birth is missing", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe^Jane^Ann|",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/date of birth|dob/i);
  });

  it("throws a descriptive error when the date of birth is not formatted as YYYYMMDD", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe^Jane^Ann|1980-01-02",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/date of birth|dob/i);
  });

  it("throws a descriptive error when the date of birth is not a real calendar date", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe^Jane^Ann|19801340",
      "DET|Essential hypertension"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/date of birth|dob/i);
  });

  it("throws a descriptive error when the diagnosis is missing", () => {
    const input = [
      "MSG|20240418|A01",
      "PRS|Doe^Jane^Ann|19800102",
      "DET|"
    ].join("\n");

    expect(() => parseMessage(input)).toThrow(/diagnosis/i);
  });
});
