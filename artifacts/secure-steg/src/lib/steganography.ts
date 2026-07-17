export function hideMessageInImageData(imageData: ImageData, message: string): ImageData {
  const textEncoder = new TextEncoder();
  const msgBytes = textEncoder.encode(message);
  
  const headerBytes = new Uint8Array(4);
  const view = new DataView(headerBytes.buffer);
  view.setUint32(0, msgBytes.length, false); // big-endian
  
  const totalBytes = new Uint8Array(4 + msgBytes.length);
  totalBytes.set(headerBytes, 0);
  totalBytes.set(msgBytes, 4);
  
  const requiredBits = totalBytes.length * 8;
  const pixels = imageData.width * imageData.height;
  const maxBits = pixels * 3;
  
  if (requiredBits > maxBits) {
    throw new Error('Message is too large to hide in this image.');
  }
  
  const newImageData = new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
  
  let bitIndex = 0;
  
  for (let i = 0; i < newImageData.data.length; i += 4) {
    if (bitIndex < requiredBits) {
      for (let channel = 0; channel < 3; channel++) {
        if (bitIndex < requiredBits) {
          const byteIdx = Math.floor(bitIndex / 8);
          const bitInByte = 7 - (bitIndex % 8);
          const bitVal = (totalBytes[byteIdx] >> bitInByte) & 1;
          
          newImageData.data[i + channel] = (newImageData.data[i + channel] & ~1) | bitVal;
          bitIndex++;
        }
      }
    } else {
      break;
    }
  }
  
  return newImageData;
}

export function extractMessageFromImageData(imageData: ImageData): string {
  let headerValue = 0;
  let bitIndex = 0;
  
  for (let i = 0; i < imageData.data.length && bitIndex < 32; i += 4) {
    for (let channel = 0; channel < 3 && bitIndex < 32; channel++) {
      const bitVal = imageData.data[i + channel] & 1;
      headerValue = (headerValue << 1) | bitVal;
      bitIndex++;
    }
  }
  
  const maxAllowed = (imageData.width * imageData.height * 3) / 8 - 4;
  if (headerValue <= 0 || headerValue > maxAllowed) {
    throw new Error('No valid message found or header corrupted.');
  }
  
  const msgBytes = new Uint8Array(headerValue);
  let msgBitIndex = 0;
  const totalMsgBits = headerValue * 8;
  let currentByte = 0;
  
  for (let i = 0; i < imageData.data.length && msgBitIndex < totalMsgBits; i += 4) {
    for (let channel = 0; channel < 3; channel++) {
      const globalBitIndex = (i / 4) * 3 + channel;
      if (globalBitIndex >= 32 && msgBitIndex < totalMsgBits) {
        const bitVal = imageData.data[i + channel] & 1;
        currentByte = (currentByte << 1) | bitVal;
        msgBitIndex++;
        
        if (msgBitIndex % 8 === 0) {
          msgBytes[(msgBitIndex / 8) - 1] = currentByte;
          currentByte = 0;
        }
      }
    }
  }
  
  return new TextDecoder().decode(msgBytes);
}

export async function loadImageFile(file: File): Promise<{ imageData: ImageData, width: number, height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return reject(new Error('Canvas context not available'));
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resolve({ imageData, width: canvas.width, height: canvas.height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

export async function imageDataToPngBlob(imageData: ImageData, width: number, height: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas context not available'));
    ctx.putImageData(imageData, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
