/**
 * Story templates. Placeholders: {name}, {first} (the first number alone), {firstObjects} (number and noun), {second}, {secondObjects}, {objects} (plural noun).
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
  "story.multiply.1": "{name} met {secondObjects} dans chaque boîte. Il y a {first} boîtes. Combien de {objects} y a-t-il en tout ?",
  "story.multiply.2": "Sur chaque table, il y a {secondObjects}. Il y a {first} tables. Combien de {objects} y a-t-il en tout ?",
  "story.multiply.3": "{name} fait {first} piles de {secondObjects}. Combien de {objects} {name} a-t-il en tout ?",
  "story.multiply.4": "Dans chaque sac, il y a {secondObjects}. {name} a {first} sacs. Combien de {objects} y a-t-il en tout ?",
  "story.divide.1": "{name} a {firstObjects}. {name} les partage en parts égales dans {second} boîtes. Combien de {objects} y a-t-il dans chaque boîte ?",
  "story.divide.2": "Il y a {firstObjects} à ranger en parts égales sur {second} tables. Combien de {objects} y a-t-il sur chaque table ?",
  "story.divide.3": "{name} partage {firstObjects} entre {second} amis, tous en reçoivent autant. Combien de {objects} chaque ami reçoit-il ?",
  "story.divide.4": "{name} a {firstObjects} et les met dans {second} sacs, autant dans chaque sac. Combien de {objects} y a-t-il dans chaque sac ?",
} as const;
