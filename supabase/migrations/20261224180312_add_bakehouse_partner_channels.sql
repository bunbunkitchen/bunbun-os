SET LOCAL lock_timeout = '3s';
ALTER TABLE public.sales
  DROP CONSTRAINT sales_sales_channel_check,
  ADD CONSTRAINT sales_sales_channel_check CHECK (
    sales_channel IN ('PUBLIC_HUB', 'PUBLIC_COFFEE', 'DIRECT', 'CAFE_OTHER',
                      'KEKOPI', 'KINAREE', 'BUKIT_NAGRAK')
  );
