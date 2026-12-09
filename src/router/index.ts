import { createRouter, createWebHashHistory } from "vue-router";
import { useStudentStore } from "../stores/studentStore";

const routesNeedingStudent: readonly string[] = ["home", "subject", "game", "mistakes"];

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: () => import("../views/HomeView.vue") },
    {
      path: "/matiere/:subject",
      name: "subject",
      component: () => import("../views/SubjectView.vue"),
      props: true,
    },
    {
      path: "/jeu/:code",
      name: "game",
      component: () => import("../views/GameView.vue"),
      props: true,
    },
    {
      path: "/matiere/:subject/erreurs",
      name: "mistakes",
      component: () => import("../views/MistakesView.vue"),
      props: true,
    },
    { path: "/eleves", name: "students", component: () => import("../views/StudentsView.vue") },
    { path: "/eleves/nouveau", name: "new-student", component: () => import("../views/NewStudentView.vue") },
    { path: "/parametres", name: "settings", component: () => import("../views/SettingsView.vue") },
    { path: "/credits", name: "credits", component: () => import("../views/CreditsView.vue") },
  ],
});

router.beforeEach((to) => {
  const studentStore = useStudentStore();
  const needsStudent = routesNeedingStudent.includes(String(to.name));
  if (needsStudent && studentStore.activeStudentId === null) return { name: "students" };
  return true;
});
