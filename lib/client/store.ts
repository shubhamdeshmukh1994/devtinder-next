import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import type { PublicUser } from "@/lib/types";

const userSlice = createSlice({
  name: "user",
  initialState: null as PublicUser | null,
  reducers: {
    setUser: (_state, action: PayloadAction<PublicUser | null>) => action.payload,
  },
});

export const { setUser } = userSlice.actions;

export const makeStore = () => configureStore({ reducer: { user: userSlice.reducer } });

type Store = ReturnType<typeof makeStore>;
export const useAppDispatch = useDispatch.withTypes<Store["dispatch"]>();
export const useAppSelector = useSelector.withTypes<ReturnType<Store["getState"]>>();
