import axios from "axios";

const environment = {
  baseURL_API: "https://manstock.com.br/gcommerce/api/public/index.php/api/v3/",
  // baseURL_API: "http://localhost:8181/api/public/index.php/api/v3/",
}

const libAxios = axios.create({
  baseURL: environment.baseURL_API,
  responseType: 'json',
  headers: {
    'Content-Type': 'application/json, multipart/form-data'
  }
});

export default libAxios;