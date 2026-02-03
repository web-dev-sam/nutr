import { ref, onMounted, onUnmounted } from 'vue';

export const useVisualViewport = () => {
  const height = ref(window.innerHeight);

  const update = () => {
    height.value = window.visualViewport?.height ?? window.innerHeight;
  };

  onMounted(() => {
    update();
    window.visualViewport?.addEventListener('resize', update);
  });

  onUnmounted(() => {
    window.visualViewport?.removeEventListener('resize', update);
  });

  return { height };
};
