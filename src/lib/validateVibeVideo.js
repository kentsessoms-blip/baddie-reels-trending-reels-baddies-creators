import { VIBE_MAX_BYTES, VIBE_MAX_SECONDS } from "@/lib/vibeUpload";

export default async function validateVibeVideo(file, knownDuration, maxSeconds = VIBE_MAX_SECONDS) {
  if (!file?.size) throw new Error("Choose a video first.");
  if (file.size > VIBE_MAX_BYTES) throw new Error("Keep your video under 200MB.");
  if (file.type && !file.type.startsWith("video/")) throw new Error("Choose a video file.");
  const duration = Number.isFinite(knownDuration) && knownDuration > 0
    ? knownDuration
    : await new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const url = URL.createObjectURL(file);
      let timer;
      const finish = (error, seconds) => {
        clearTimeout(timer);
        video.onloadedmetadata = video.ontimeupdate = video.onerror = null;
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
        error ? reject(new Error(error)) : resolve(seconds);
      };
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) finish(null, video.duration);
        else video.currentTime = 1e10;
      };
      video.ontimeupdate = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) finish(null, video.duration);
      };
      video.onerror = () => finish("This video could not be read. Please record again or choose another video.");
      timer = setTimeout(() => finish("Unable to check video length. Please choose another video."), 15000);
      video.src = url;
    });
  if (duration > maxSeconds) throw new Error(`Videos can be up to ${Math.round(maxSeconds / 60)} minutes. Please record a shorter video.`);
  return duration;
}