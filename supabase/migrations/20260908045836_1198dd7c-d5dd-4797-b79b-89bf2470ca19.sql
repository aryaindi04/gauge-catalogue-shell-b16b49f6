create or replace function private.notify_new_enquiry()
returns trigger
language plpgsql
security definer
set search_path = private, net, public
as $$
declare
  req_id bigint;
begin
  select net.http_post(
    url := 'https://xiemglfrcskioawlssuy.supabase.co/functions/v1/notify-new-enquiry',
    body := jsonb_build_object(
      'type', 'INSERT',
      'table', 'enquiries',
      'schema', 'public',
      'record', to_jsonb(new)
    ),
    headers := jsonb_build_object('Content-Type', 'application/json'),
    timeout_milliseconds := 5000
  ) into req_id;
  return new;
exception when others then
  raise warning 'notify_new_enquiry failed: %', sqlerrm;
  return new;
end;
$$;