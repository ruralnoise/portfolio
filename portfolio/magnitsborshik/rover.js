const roverStory = document.querySelector('.rover-story');
const roverVideo = roverStory.querySelector('video');

function syncRoverStory() {
  for (const animation of roverStory.getAnimations({ subtree: true })) {
    animation.currentTime = roverVideo.currentTime * 1000;
    if (roverVideo.paused) animation.pause();
    else animation.play();
  }
}

roverVideo.addEventListener('playing', syncRoverStory);
roverVideo.addEventListener('pause', syncRoverStory);
roverVideo.addEventListener('seeked', syncRoverStory);
roverVideo.addEventListener('waiting', () => {
  for (const animation of roverStory.getAnimations({ subtree: true })) animation.pause();
});
syncRoverStory();
