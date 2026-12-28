import { supabase } from "@/integrations/supabase/client";

export type RequestType = "contact";

/** Sends a public form to the `submit-request` backend function, which stores it and emails the team. */
export const sendRequest = async (type: RequestType, form: HTMLFormElement) => {
  const data = new FormData(form);
  const { error } = await supabase.functions.invoke("submit-request", { body: { ...Object.fromEntries(data), type } });
  if (error) throw error;
};
