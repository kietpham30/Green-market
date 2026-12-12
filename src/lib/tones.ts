export type Tone = "green" | "amber" | "red" | "gray" | "blue" | "forest";

export function quoteTone(status: string): Tone {
  switch (status) {
    case "PENDING":
      return "amber";
    case "RESPONDED":
      return "blue";
    case "ACCEPTED":
      return "green";
    case "DECLINED":
      return "red";
    default:
      return "gray";
  }
}

export function listingTone(status: string): Tone {
  switch (status) {
    case "ACTIVE":
      return "green";
    case "DRAFT":
      return "amber";
    default:
      return "gray";
  }
}

export function reportTone(status: string): Tone {
  switch (status) {
    case "OPEN":
      return "amber";
    case "RESOLVED":
      return "green";
    default:
      return "gray";
  }
}
