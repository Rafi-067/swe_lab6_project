import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-dom/client", () => ({
	default: {
		createRoot: vi.fn()
	}
}));

vi.mock("./App.jsx", () => ({
	default: vi.fn()
}));

import ReactDOM from "react-dom/client";
import App from "./App.jsx";

describe("application entry point", () => {
	const rootElement = {};
	const render = vi.fn();
	const documentMock = {
		getElementById: vi.fn(() => rootElement)
	};

	beforeEach(() => {
		vi.clearAllMocks();
		ReactDOM.createRoot.mockReturnValue({ render });
		vi.stubGlobal("document", documentMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("mounts the app in React strict mode at the root element", async () => {
		await import("./main.jsx");

		expect(documentMock.getElementById).toHaveBeenCalledWith("root");
		expect(ReactDOM.createRoot).toHaveBeenCalledWith(rootElement);

		const renderedTree = render.mock.calls[0][0];
		expect(render).toHaveBeenCalledOnce();
		expect(renderedTree.type).toBe(React.StrictMode);
		expect(renderedTree.props.children.type).toBe(App);
	});
});
