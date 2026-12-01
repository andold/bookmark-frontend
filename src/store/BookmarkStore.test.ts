// 정렬 로직만 검사하므로 백엔드 호출 모듈(axios)은 불러오지 않는다.
jest.mock("../repository/BookmarkRepository", () => ({ __esModule: true, default: {} }));

import store from "./BookmarkStore";
import Bookmark from "../model/Bookmark";

function bookmark(id: number, title: string, count: number | null): Bookmark {
	return {
		sid: id, id, title, url: null, description: null, pid: 0, count,
		created: null, updated: null, parent: null, children: [], depth: 0, collapsed: false,
	};
}

test("카운트 내림차순, 카운트가 같으면 제목 사전순으로 정렬한다", () => {
	const sorted = [
		bookmark(1, "다", 5),
		bookmark(2, "가", 5),
		bookmark(3, "나", 10),
		bookmark(4, "B", null),
		bookmark(5, "A", 0),
	].sort(store.compareByCountThenTitle);

	expect(sorted.map(b => b.title)).toEqual(["나", "가", "다", "A", "B"]);
});

test("makeMap은 1차분류를 같은 규칙으로 정렬한다", () => {
	const root = bookmark(0, "root", 0);
	const map = store.makeMap([root, { ...bookmark(1, "다", 3), pid: 0 }, { ...bookmark(2, "가", 3), pid: 0 }, { ...bookmark(3, "나", 7), pid: 0 }]);
	expect(map.get(0)!.children!.map(b => b.title)).toEqual(["나", "가", "다"]);
});
