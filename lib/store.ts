/**
 * Dead-simple session storage for the analysis result + uploaded video.
 * We stash the file as an object URL so the result page can play it back without re-uploading.
 * (Per-tab, lost on refresh — fine for a personal tool.)
 */
import type { AnalysisResponse } from "./api";

let _result: AnalysisResponse | null = null;
let _videoUrl: string | null = null;

export function setResult(r: AnalysisResponse, file: File) {
  _result = r;
  if (_videoUrl) URL.revokeObjectURL(_videoUrl);
  _videoUrl = URL.createObjectURL(file);
}

export function getResult(): { data: AnalysisResponse; videoUrl: string } | null {
  if (!_result || !_videoUrl) return null;
  return { data: _result, videoUrl: _videoUrl };
}

export function clearResult() {
  if (_videoUrl) URL.revokeObjectURL(_videoUrl);
  _result = null;
  _videoUrl = null;
}
