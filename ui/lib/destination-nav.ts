export type DestinationFrom = "home" | "profile";

export function destinationDetailHref(
  placeId: string,
  from: DestinationFrom
): string {
  return `/destinations/${placeId}?from=${from}`;
}

export function destinationBackHref(from: string | undefined): string {
  if (from === "profile") return "/profile";
  return "/#destinations";
}
