-- Adds the SANDBOX payment provider used when no real gateway is configured.
ALTER TYPE "PaymentProvider" ADD VALUE IF NOT EXISTS 'SANDBOX';
