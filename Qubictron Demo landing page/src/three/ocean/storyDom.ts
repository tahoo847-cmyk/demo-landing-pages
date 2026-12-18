/**
 * Bridge between the 3D container story and its DOM layer. HeroSection
 * registers the overlay elements here; ContainerStory (inside the Canvas)
 * positions and fades them every frame from director.story, so the whole
 * sequence is scroll-driven and reversible from a single source of truth.
 */
export type StoryDom = {
  layer: HTMLElement | null;
  message1: HTMLElement | null;
  message2: HTMLElement | null;
  card: HTMLElement | null;
  labels: (HTMLElement | null)[];
  lines: (SVGLineElement | null)[];
};

export const storyDom: StoryDom = {
  layer: null,
  message1: null,
  message2: null,
  card: null,
  labels: [null, null, null],
  lines: [null, null, null, null], // 0–2 labels, 3 container → card
};
