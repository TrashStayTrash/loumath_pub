export interface StoryObject { singular: string; plural: string }

/** First names for the stories, both girls and boys. */
export const storyNames: readonly string[] = ["Léa", "Samuel", "Zoé", "Noah", "Emma", "Louis", "Alice", "Jacob"];

/** Things to count. Every word starts with a consonant (see frStoryTemplates.ts). */
export const storyObjects: readonly StoryObject[] = [
  { singular: "bille", plural: "billes" },
  { singular: "pomme", plural: "pommes" },
  { singular: "crayon", plural: "crayons" },
  { singular: "gomme", plural: "gommes" },
  { singular: "carte", plural: "cartes" },
  { singular: "ballon", plural: "ballons" },
  { singular: "bonbon", plural: "bonbons" },
  { singular: "livre", plural: "livres" },
];
