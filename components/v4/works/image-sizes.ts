// Значение sizes учитывает масштаб 1,6 у кадров, обрезанных по пояс.
export const wideSizes = (crop: boolean) => crop
  ? '(max-width:1023px) min(764.8px, calc(160vw - 51.2px)), (max-width:1279px) min(764.8px, calc(120svh - 192px), calc(53.334vw - clamp(25.6px, 3.6267vw, 68.267px) - 17.067px)), min(764.8px, calc(120svh - 192px), calc(53.334vw - clamp(25.6px, 3.6267vw, 68.267px) - 25.6px))'
  : '(max-width:1023px) min(478px, calc(100vw - 32px)), (max-width:1279px) 32vw, 30vw';

export const gridSizes = (crop: boolean, archive = false) => crop
  ? archive
    ? '(max-width:599px) calc(80vw - 32px), (max-width:1023px) calc(53.334vw - 34.134px), (max-width:1279px) calc(53.334vw - clamp(25.6px, 3.6267vw, 68.267px) - 17.067px), min(688px, calc(40vw - clamp(19.2px, 2.72vw, 51.2px) - 28.8px))'
    : '(max-width:599px) calc(80vw - 32px), (max-width:1023px) calc(53.334vw - 34.134px), (max-width:1279px) calc(40vw - clamp(19.2px, 2.72vw, 51.2px) - 19.2px), min(688px, calc(40vw - clamp(19.2px, 2.72vw, 51.2px) - 28.8px))'
  : archive ? '(max-width:599px) calc(50vw - 20px), (max-width:1279px) calc(34vw - 20px), 25vw' : '(max-width:599px) calc(50vw - 20px), (max-width:1023px) calc(34vw - 20px), 25vw';
