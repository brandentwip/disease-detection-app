import type { CameraFeed } from '../types';

export class CameraService {
  private videoElement: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;

  private async waitForVideoReady(videoElement: HTMLVideoElement): Promise<void> {
    if (videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && videoElement.videoWidth > 0) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Camera stream did not become ready in time.'));
      }, 4000);

      const onReady = () => {
        cleanup();
        resolve();
      };

      const cleanup = () => {
        window.clearTimeout(timeout);
        videoElement.removeEventListener('loadeddata', onReady);
        videoElement.removeEventListener('canplay', onReady);
      };

      videoElement.addEventListener('loadeddata', onReady, { once: true });
      videoElement.addEventListener('canplay', onReady, { once: true });
    });
  }

  async initializeCamera(videoElement: HTMLVideoElement): Promise<CameraFeed> {
    try {
      this.videoElement = videoElement;

      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: false
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoElement) {
        videoElement.srcObject = this.stream;
        try {
          await videoElement.play();
        } catch (playError) {
          // Some browsers reject autoplay, but the camera stream may still be usable.
          console.warn('Video autoplay was blocked; user interaction may be required.', playError);
        }
        await this.waitForVideoReady(videoElement);
      }

      return {
        stream: this.stream,
        isActive: true,
        error: null
      };
    } catch (error) {
      console.error('Error accessing camera:', error);
      return {
        stream: null,
        isActive: false,
        error: error instanceof Error ? error.message : 'Unknown camera error'
      };
    }
  }

  async stopCamera(): Promise<void> {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }

  async captureFrame(): Promise<string | null> {
    if (!this.videoElement) return null;

    const width = this.videoElement.videoWidth;
    const height = this.videoElement.videoHeight;
    if (!width || !height) {
      console.error('Cannot capture frame: video stream has no dimensions yet.');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(this.videoElement, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  }

  async getCameraDevices(): Promise<MediaDeviceInfo[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'videoinput');
    } catch (error) {
      console.error('Error enumerating camera devices:', error);
      return [];
    }
  }
}