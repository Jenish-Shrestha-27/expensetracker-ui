import { DeleteRequest, GetRequest, PostRequest, PutRequest } from "@/plugin/http";

export const apiGetExpense = (page = 0, size = 5) => {
  return GetRequest(
    `expenses?page=${page}&size=${size}`
  );
};
export const apiGetExpenseById: any=(id: number)=>{
    return GetRequest(`/expenses/${id}`);
}
export const apiDeleteExpense: any=(id: number)=>{
    return DeleteRequest(`/expenses/${id}`);
}
export const apiEditExpense: any=(id: number, data: any)=>{
    return PutRequest(`/expenses/${id}`, data);
}
export const apiAddExpense: any=(data: any)=>{
    return PostRequest("/expenses", data);
}
export const getTotalExpense: any=()=>{
    return GetRequest("/expenses/total");
}