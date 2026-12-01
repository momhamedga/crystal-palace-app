import type { ImageSourcePropType } from 'react-native';

const PLACEHOLDER_IMAGE: ImageSourcePropType = require('../../../assets/products/placeholder.png');

const PRODUCT_IMAGE_MAP: Record<string, ImageSourcePropType> = {
  'assets/products/placeholder.png': PLACEHOLDER_IMAGE,
};

/**
 * Maps a product image asset path from catalog data to a static require() asset.
 * Falls back to the default Crystal Palace placeholder image when missing or unmapped.
 */
export function resolveProductImage(imagePath?: string): ImageSourcePropType {
  if (!imagePath) {
    return PLACEHOLDER_IMAGE;
  }
  return PRODUCT_IMAGE_MAP[imagePath] ?? PLACEHOLDER_IMAGE;
}
