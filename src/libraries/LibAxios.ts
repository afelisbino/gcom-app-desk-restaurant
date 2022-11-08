import axios from "axios";

const environment = {
  baseURL_API: "http://localhost:8181/api/public/index.php/api/v3/",
}

const libAxios = axios.create({
  baseURL: environment.baseURL_API,
  headers: {
    'Content-Type': 'application/json, multipart/form-data'
  }
});

export default libAxios;