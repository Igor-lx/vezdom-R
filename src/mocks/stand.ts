export async function startMocks() {
  const { startMocks: start } = await import("./browser");
  await start();
}
export { Workbench } from "./dev-panel/Workbench";
export { SessionControl } from "./dev-panel/SessionControl";
