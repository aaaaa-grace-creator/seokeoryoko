import { destinations } from "@/data/destinations";
import { conversations } from "@/data/conversations";
import { getPrisma } from "@/lib/db";

export type SearchResultType = "destination" | "conversation" | "board";

export type SearchResult = {
  type: SearchResultType;
  id: string;
  title: string;
  snippet: string;
  href: string;
  categoryLabel: string;
};

export type SearchResponse = {
  query: string;
  results: SearchResult[];
  counts: {
    destination: number;
    conversation: number;
    board: number;
    total: number;
  };
};

const MAX_PER_TYPE = 12;

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function matches(haystack: string, query: string) {
  const q = normalize(query);
  if (!q) return false;
  const hay = normalize(haystack);
  if (hay.includes(q)) return true;
  const tokens = q.split(" ").filter((t) => t.length >= 1);
  return tokens.some((token) => hay.includes(token));
}

function makeSnippet(text: string, max = 96) {
  const oneLine = text.replace(/\s+/g, " ").trim();
  if (oneLine.length <= max) return oneLine;
  return `${oneLine.slice(0, max)}…`;
}

function searchDestinations(query: string): SearchResult[] {
  return destinations
    .filter((place) =>
      matches(
        [place.name, place.region, place.description, place.id].join(" "),
        query
      )
    )
    .slice(0, MAX_PER_TYPE)
    .map((place) => ({
      type: "destination" as const,
      id: place.id,
      title: place.name,
      snippet: makeSnippet(`${place.region} · ${place.description}`),
      href: `/destinations/${place.id}`,
      categoryLabel: "여행지",
    }));
}

function searchConversations(query: string): SearchResult[] {
  return conversations
    .filter((phrase) =>
      matches(
        [
          phrase.title,
          phrase.japanese,
          phrase.hiragana ?? "",
          phrase.pronunciation,
          phrase.korean,
          phrase.categories.join(" "),
          phrase.tags.join(" "),
        ].join(" "),
        query
      )
    )
    .slice(0, MAX_PER_TYPE)
    .map((phrase) => ({
      type: "conversation" as const,
      id: phrase.id,
      title: phrase.title,
      snippet: makeSnippet(
        `${phrase.categories.join(", ")} · ${phrase.japanese} · ${phrase.korean}`
      ),
      href: "/conversation",
      categoryLabel: "회화",
    }));
}

async function searchBoardPosts(query: string): Promise<SearchResult[]> {
  const prisma = getPrisma();
  const posts = await prisma.boardPost.findMany({
    where: {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: MAX_PER_TYPE,
    select: {
      id: true,
      title: true,
      content: true,
    },
  });

  return posts.map((post) => ({
    type: "board" as const,
    id: String(post.id),
    title: post.title,
    snippet: makeSnippet(post.content),
    href: "/board",
    categoryLabel: "커뮤니티",
  }));
}

export async function runSearch(rawQuery: string): Promise<SearchResponse> {
  const query = rawQuery.trim();
  if (!query) {
    return {
      query: "",
      results: [],
      counts: { destination: 0, conversation: 0, board: 0, total: 0 },
    };
  }

  const destinationResults = searchDestinations(query);
  const conversationResults = searchConversations(query);
  const boardResults = await searchBoardPosts(query);

  const results = [...destinationResults, ...conversationResults, ...boardResults];

  return {
    query,
    results,
    counts: {
      destination: destinationResults.length,
      conversation: conversationResults.length,
      board: boardResults.length,
      total: results.length,
    },
  };
}
