import axios from "axios";

class BookmarkRepository {
	async sample(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.get("/terran/bookmark/sample", request)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}

	async create(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/", request)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async search(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/search", request)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async major(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/search", { pid: 0, expand: true })
			.then(response => {
				axios.post("/terran/bookmark/search", { pid: response.data[0].pid, expand: true })
					.then(response => {
						onSuccess && onSuccess(request, response.data[0].children.sort((a: any, b: any) => b.count - a.count), element);
					})
					.catch(error => onError && onError(request, error, element));
			})
			.catch(error => onError(request, error, element));
	}
	async batch(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/batch", request)
			.then(response => onSuccess && onSuccess(request, response.data.content, element))
			.catch(error => onError && onError(request, error, element));
	}
	async update(request: any, onSuccess?: any, onError?: any, element?: any) {
		const updating = { ...request };
		updating.children = null;
		return axios.put("/terran/bookmark/" + request.id, updating)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async increaseCount(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.put(`/terran/bookmark/${request.id}/count`)
			.then(response => {
				onSuccess && onSuccess(request, response.data, element);
			})
			.catch(error => {
				onError && onError(request, error, element);
			});
	}
	async remove(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.delete("/terran/bookmark/" + request.id)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async download(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios({
			url: "/terran/bookmark/download",
			method: "GET",
			responseType: "blob",
		}).then(response => {
			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement("a");
			link.href = url;
			link.setAttribute("download", request);
			document.body.appendChild(link);
			link.click();
			link.parentNode!.removeChild(link);
			onSuccess && onSuccess(request, response.data, element);
		})
		.catch(error => onError && onError(request, error, element));
	}
	async upload(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/upload", request)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async aggreagateCount(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.get("/terran/bookmark/control/aggregate-count", request)
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async countHalf(request: any, onSuccess?: any, onError?: any, element?: any) {
		return axios.get("/terran/bookmark/control/decrease-count-half")
			.then(response => onSuccess && onSuccess(request, response.data, element))
			.catch(error => onError && onError(request, error, element));
	}
	async deduplicate(onSuccess?: any, onError?: any, element?: any) {
		return axios.post("/terran/bookmark/control/deduplicate")
			.then(response => onSuccess && onSuccess(response.data, element))
			.catch(error => onError && onError(error, element));
	}

}
const repository = new BookmarkRepository();
export default repository;
