import { defineStore } from 'pinia';

interface PageInfo {
  title: string;
  icon: string;
}

export const useUIStore = defineStore('ui', {
  state: () => ({
    currentPageInfo: null as PageInfo | null,
  }),

  actions: {
    updatePageInfo(title: string, icon: string) {
      this.currentPageInfo = {
        title,
        icon,
      };
    },
  },
});
