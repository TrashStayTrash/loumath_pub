/**
 * Story templates. Placeholders: {name}, {firstObjects} (number and noun), {second}, {secondObjects}, {objects} (plural noun).
 * Objects all start with a consonant, so "de {objects}" never needs an elision.
 */
export const frStoryTemplates = {
  "story.add.1": "{name} a {firstObjects}. On lui en donne {second}. Combien de {objects} y a-t-il maintenant ?",
  "story.add.2": "Dans un panier, il y a {firstObjects}. {name} en ajoute {second}. Combien de {objects} y a-t-il dans le panier ?",
  "story.add.3": "{name} a {firstObjects} dans sa main et {secondObjects} dans son sac. Combien de {objects} y a-t-il en tout ?",
  "story.add.4": "Sur la table, il y a {firstObjects}. {name} en pose {second} de plus. Combien de {objects} y a-t-il sur la table ?",
  "story.subtract.1": "{name} a {firstObjects}. {name} en donne {second} à un ami. Combien de {objects} lui reste-t-il ?",
  "story.subtract.2": "Dans un panier, il y a {firstObjects}. {name} en retire {second}. Combien de {objects} reste-t-il dans le panier ?",
  "story.subtract.3": "Sur la table, il y avait {firstObjects}. Il en tombe {second} par terre. Combien de {objects} reste-t-il sur la table ?",
  "story.subtract.4": "{name} avait {firstObjects}. {name} en perd {second}. Combien de {objects} lui reste-t-il ?",
} as const;
