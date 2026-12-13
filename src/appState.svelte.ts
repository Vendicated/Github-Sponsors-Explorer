import { persistedState } from "./utils/idbPersistedState";

export const sponsorsFileHandle =
    persistedState<FileSystemFileHandle>("sponsorsFileHandle");
