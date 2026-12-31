
import sys
import json
from scenedetect import open_video, SceneManager
from scenedetect.detectors import ContentDetector


def detect_scenes(video_path):
    video = open_video(video_path)

    scene_manager = SceneManager()
    scene_manager.add_detector(
        ContentDetector(threshold=27.0, min_scene_len=15)
    )

    scene_manager.detect_scenes(video, show_progress=True)

    scenes = scene_manager.get_scene_list()

    results = []

    for index, (start, end) in enumerate(scenes, start=1):
        results.append({
            "scene": index,
            "start": round(start.get_seconds(), 2),
            "end": round(end.get_seconds(), 2),
            "duration": round(
                end.get_seconds() - start.get_seconds(), 2
            )
        })

    return results


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Video path is required"
        }))
        sys.exit(1)

    try:
        scenes = detect_scenes(sys.argv[1])

        print(json.dumps({
            "success": True,
            "totalScenes": len(scenes),
            "scenes": scenes
        }))

    except Exception as error:
        print(json.dumps({
            "success": False,
            "error": str(error)
        }))
        sys.exit(1)
