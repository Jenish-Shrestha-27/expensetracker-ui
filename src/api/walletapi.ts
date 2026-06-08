import { GetRequest, PostRequest, PutRequest } from "@/plugin/http";

export const getWalletapi = () => {
  return GetRequest("/wallet");
};
export const DeductWalletapi = ( data: any) => {
  return PutRequest(`/wallet/deduct`, data);
};
export const AddWalletapi = (data: any) => {
  return PutRequest("/wallet/add", data);
};
