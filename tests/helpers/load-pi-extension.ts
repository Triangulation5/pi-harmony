import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const piRequire = createRequire(import.meta.resolve("@earendil-works/pi-coding-agent"));
const { createJiti } = piRequire("jiti");
const jiti = createJiti(import.meta.url, { moduleCache: false });

export async function loadPiExtension<T>(extensionUrl: URL): Promise<T> {
	return await jiti.import(fileURLToPath(extensionUrl), { default: true }) as T;
}
