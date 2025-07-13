/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import p5 from 'p5';
import { SuggestedItemForP5 } from './P5CardPreviewCanvas';

// NOTE: This sketch is currently not used in the main application flow (index.tsx)
// as of the latest changes for the Step 3 preview. It's kept for potential future use
// or if a more complex p5.js based preview is desired elsewhere.


export type P5CardPreviewSketchInstance = p5 & {
  loadedP5Images?: p5.Image[];
  allItemsToDraw?: SuggestedItemForP5[];
  updateItems?: (newItems: SuggestedItemForP5[]) => void;
};

interface LoadedImageEntry {
  id: string; 
  p5Image: p5.Image;
  label: string;
}

export const p5CardPreviewSketch = (
  p: P5CardPreviewSketchInstance,
  initialItems: SuggestedItemForP5[],
  container: HTMLDivElement
) => {
  let loadedImageEntries: LoadedImageEntry[] = [];
  let allItemsForDrawing: SuggestedItemForP5[] = []; 
  
  const imagesToLoadPerSet = initialItems.length;
  let imagesActuallyLoadedCount = 0;
  let canvasInitialized = false;

  const CARD_BORDER_RADIUS = 8;
  const GUTTER = 15;
  const LABEL_HEIGHT_PERCENTAGE = 0.20; 
  const TEXT_PADDING = 5;
  const MIN_CARD_WIDTH = 120;


  const calculateLayout = (canvasWidth: number, numItems: number) => {
    const availableWidth = canvasWidth - 2 * GUTTER;
    let cardsPerRow = Math.floor(availableWidth / (MIN_CARD_WIDTH + GUTTER));
    if (cardsPerRow <= 0) cardsPerRow = 1;
    
    const cardWidth = (availableWidth - (cardsPerRow - 1) * GUTTER) / cardsPerRow;
    const cardHeight = cardWidth * 1.25; 

    const numRows = Math.ceil(numItems / cardsPerRow);
    const totalContentHeight = numRows * cardHeight + (numRows > 0 ? numRows -1 : 0) * GUTTER + 2 * GUTTER;
    
    return { cardsPerRow, cardWidth, cardHeight, totalContentHeight };
  };


  const attemptInitializeOrShowLoading = () => {
    if (!canvasInitialized || !p || !container) return;

    if (imagesActuallyLoadedCount === imagesToLoadPerSet && imagesToLoadPerSet > 0) {
      const uniqueLoadedEntries = initialItems.map(originalItem => {
          const loaded = loadedImageEntries.find(l => l.id === originalItem.id);
          return loaded ? { ...originalItem, p5Image: loaded.p5Image } : null;
      }).filter(item => item !== null) as (SuggestedItemForP5 & {p5Image: p5.Image})[];
      
      allItemsForDrawing = [...uniqueLoadedEntries, ...uniqueLoadedEntries]; 
      p.loop(); 
    } else if (imagesToLoadPerSet === 0) {
        p.background(245, 245, 240);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(16);
        p.fill(100);
        p.text("No items to preview.", p.width / 2, p.height / 2);
        p.noLoop();
    } else {
      p.background(245, 245, 240);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(16);
      p.fill(100);
      p.text(`Loading card previews... (${imagesActuallyLoadedCount}/${imagesToLoadPerSet})`, p.width / 2, p.height / 2);
      p.noLoop();
    }
  };

  const onImageLoadSuccess = (img: p5.Image, item: SuggestedItemForP5) => {
    loadedImageEntries.push({ id: item.id, p5Image: img, label: item.userLabel });
    imagesActuallyLoadedCount++;
    attemptInitializeOrShowLoading();
  };

  const onImageLoadError = (item: SuggestedItemForP5) => {
    console.error(`Failed to load image for preview: ${item.imageUrl}`);
    const placeholder = p.createImage(100, 100);
    placeholder.loadPixels();
    for (let i = 0; i < placeholder.width; i++) {
      for (let j = 0; j < placeholder.height; j++) {
        placeholder.set(i, j, p.color(230,230,230));
      }
    }
    placeholder.updatePixels();
    loadedImageEntries.push({ id: item.id, p5Image: placeholder, label: item.userLabel });
    imagesActuallyLoadedCount++; 
    attemptInitializeOrShowLoading();
  };
  
  p.updateItems = (newItems: SuggestedItemForP5[]) => {
    initialItems = newItems; 
    imagesActuallyLoadedCount = 0;
    loadedImageEntries = [];
    allItemsForDrawing = []; 

    if (initialItems.length > 0) {
        initialItems.forEach(item => {
            p.loadImage(item.imageUrl, 
                (loadedImg) => onImageLoadSuccess(loadedImg, item), 
                () => onImageLoadError(item)
            );
        });
    }
    attemptInitializeOrShowLoading(); 
  };


  p.setup = () => {
    const initialLayout = calculateLayout(container.clientWidth, initialItems.length * 2);
    p.createCanvas(container.clientWidth, Math.max(container.clientHeight, initialLayout.totalContentHeight)).parent(container);
    p.pixelDensity(p.displayDensity());
    canvasInitialized = true;
    
    if (p.updateItems) { 
       p.updateItems(initialItems);
    }
  };

  p.draw = () => {
    p.background(250, 248, 240); 
    
    if (allItemsForDrawing.length === 0) {
        attemptInitializeOrShowLoading(); 
        return;
    }

    const { cardsPerRow, cardWidth, cardHeight } = calculateLayout(p.width, allItemsForDrawing.length);

    allItemsForDrawing.forEach((item, index) => {
      const castItem = item as (SuggestedItemForP5 & { p5Image?: p5.Image });
      const p5Img = castItem.p5Image;

      const col = index % cardsPerRow;
      const row = Math.floor(index / cardsPerRow);
      const x = GUTTER + col * (cardWidth + GUTTER);
      const y = GUTTER + row * (cardHeight + GUTTER);

      p.stroke(200, 180, 150);
      p.strokeWeight(1);
      p.fill(255); 
      p.rect(x, y, cardWidth, cardHeight, CARD_BORDER_RADIUS);

      const imageAreaHeight = cardHeight * (1 - LABEL_HEIGHT_PERCENTAGE);
      const imagePadding = cardWidth * 0.05;

      if (p5Img) {
        const imgAR = p5Img.width / p5Img.height;
        const availableImgWidth = cardWidth - 2 * imagePadding;
        const availableImgHeight = imageAreaHeight - 2 * imagePadding;
        const containerAR = availableImgWidth / availableImgHeight;
        
        let drawW, drawH, imgDrawX, imgDrawY;
        if (imgAR > containerAR) {
          drawW = availableImgWidth;
          drawH = drawW / imgAR;
        } else {
          drawH = availableImgHeight;
          drawW = drawH * imgAR;
        }
        imgDrawX = x + imagePadding + (availableImgWidth - drawW) / 2;
        imgDrawY = y + imagePadding + (availableImgHeight - drawH) / 2;
        p.image(p5Img, imgDrawX, imgDrawY, drawW, drawH);
      } else {
        p.fill(230, 230, 230);
        p.rect(x + imagePadding, y + imagePadding, cardWidth - 2 * imagePadding, imageAreaHeight - 2 * imagePadding);
        p.fill(100);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(12);
        p.text("Loading...", x + cardWidth / 2, y + imageAreaHeight / 2);
      }

      const labelAreaY = y + imageAreaHeight;
      const labelAreaH = cardHeight * LABEL_HEIGHT_PERCENTAGE;
      p.fill(245, 245, 240); 
      p.noStroke();
      p.rect(x + 1, labelAreaY, cardWidth - 2, labelAreaH -1 , 0, 0, CARD_BORDER_RADIUS, CARD_BORDER_RADIUS);

      p.stroke(200, 180, 150); 
      p.line(x, labelAreaY, x + cardWidth, labelAreaY);

      p.fill(51); 
      p.noStroke();
      p.textAlign(p.CENTER, p.CENTER);
      let textSize = Math.max(8, Math.min(cardWidth / 8, labelAreaH * 0.4));
      p.textSize(textSize);
      const labelText = item.userLabel.trim() || "Untitled";
      p.text(labelText, x + cardWidth / 2, labelAreaY + labelAreaH / 2, cardWidth - 2 * TEXT_PADDING);
    });
  };

  p.windowResized = () => {
    if (!container) return;
    const newLayout = calculateLayout(container.clientWidth, allItemsForDrawing.length);
    p.resizeCanvas(container.clientWidth, Math.max(container.clientHeight, newLayout.totalContentHeight));
  };
  
  const originalP5Remove = p.remove;

  p.remove = () => {
    loadedImageEntries = [];
    allItemsForDrawing = [];
    canvasInitialized = false;
    imagesActuallyLoadedCount = 0;
    
    if (typeof originalP5Remove === 'function') {
      originalP5Remove.call(p);
    }
  };
};