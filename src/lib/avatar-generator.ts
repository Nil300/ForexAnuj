import { createAvatar, Style } from '@dicebear/core'; // Import Style from core
import * as collection from '@dicebear/collection';

// Map of style names to collection modules (only including styles confirmed to be exported by @dicebear/collection)
const styleMap: { [key: string]: Style<any> } = { // Use Style<any> to satisfy generic requirement
  'adventurer': collection.adventurer,
  'adventurer-neutral': collection.adventurerNeutral,
  'avataaars': collection.avataaars,
  'big-ears': collection.bigEars,
  'big-ears-neutral': collection.bigEarsNeutral,
  'big-smile': collection.bigSmile,
  'bottts': collection.bottts,
  'croodles': collection.croodles,
  'croodles-neutral': collection.croodlesNeutral,
  'fun-emoji': collection.funEmoji,
  'icons': collection.icons,
  'identicon': collection.identicon,
  'initials': collection.initials,
  'lorelei': collection.lorelei,
  'lorelei-neutral': collection.loreleiNeutral,
  'micah': collection.micah,
  'miniavs': collection.miniavs,
  'open-peeps': collection.openPeeps,
  'personas': collection.personas,
  'pixel-art': collection.pixelArt,
  'pixel-art-neutral': collection.pixelArtNeutral,
  'shapes': collection.shapes,
  'thumbs': collection.thumbs,
  'notionists': collection.notionists,
};

/**
 * Generates a DiceBear SVG string based on style and seed.
 * @param style The DiceBear style name.
 * @param seed The unique seed (e.g., user ID).
 * @returns The SVG string.
 */
export const generateDiceBearSvg = (style: string, seed: string): string | null => {
  const styleModule = styleMap[style];
  if (!styleModule) {
    console.error(`Unknown DiceBear style: ${style}`);
    return null;
  }

  const avatar = createAvatar(styleModule, {
    seed: seed,
    size: 128,
  });

  return avatar.toString();
};

/**
 * Converts an SVG string to a data URI, handling UTF-8 characters correctly.
 * @param svgString The raw SVG string.
 * @returns The data URI string.
 */
export const svgToDataUri = (svgString: string): string => {
  // 1. Use encodeURIComponent to handle multi-byte characters
  const encoded = encodeURIComponent(svgString);
  
  // 2. Convert the encoded string to a binary string suitable for btoa
  // This replaces %xx sequences with their corresponding single-byte characters
  const binaryString = encoded.replace(/%([0-9A-F]{2})/g, (match, p1) => 
    String.fromCharCode(parseInt(p1, 16))
  );
  
  const base64Svg = btoa(binaryString);
  return `data:image/svg+xml;base64,${base64Svg}`;
};

// List of available styles for the selector
export const DICEBEAR_STYLES_LIST = Object.keys(styleMap);