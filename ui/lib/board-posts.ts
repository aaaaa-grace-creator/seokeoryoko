export type BoardPostSortable = {
  id: number;
  isPinned: boolean;
  pinnedAt: string | null;
  createdAt: string;
};

export function sortBoardPosts<T extends BoardPostSortable>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    if (a.isPinned && b.isPinned) {
      const aPin = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
      const bPin = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
      if (bPin !== aPin) return bPin - aPin;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
