const imageModules = import.meta.glob<string>('../assets/images/*.jpg', {
  eager: true,
  import: 'default',
});

export function getAssetImage(filename: string): string | undefined {
  return imageModules[`../assets/images/${filename}`];
}
