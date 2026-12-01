import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";

// 백엔드 호출을 막고 고정된 북마크 트리를 돌려준다.
// CRA는 resetMocks: true 이므로 jest.fn 대신 일반 함수를 쓴다.
jest.mock("./repository/BookmarkRepository", () => ({
	__esModule: true,
	default: {
		search: (request: any, onSuccess?: any) => {
			onSuccess && onSuccess(request, [
				{ sid: 1, id: 0, pid: 0, title: "root", url: null, description: null, count: 0, created: null, updated: null },
				{ sid: 2, id: 1, pid: 0, title: "카테고리", url: null, description: null, count: 10, created: null, updated: null },
				{ sid: 3, id: 2, pid: 1, title: "예제 링크", url: "https://example.com", description: null, count: 5, created: null, updated: null },
			]);
			return Promise.resolve();
		},
	},
}));

test("검색 바와 MODE 버튼을 렌더링한다", () => {
	render(<App />);
	expect(screen.getByRole("button", { name: "MODE" })).toBeInTheDocument();
	expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
});

test("북마크를 카드 화면에 표시한다", async () => {
	render(<App />);
	await waitFor(() => expect(screen.getByText("카테고리")).toBeInTheDocument());
	const link = screen.getByText("예제 링크").closest("a");
	expect(link).toHaveAttribute("href", "https://example.com");
});
