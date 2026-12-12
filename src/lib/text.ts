/** RSS sync can leave numeric HTML entities in titles/excerpts — decode them for display */
export const decodeEntities = (text: string) => {
  const el = document.createElement("textarea");
  el.innerHTML = text;
  return el.value;
};
