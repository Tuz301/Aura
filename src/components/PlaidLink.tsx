import React, { useCallback, useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { externalIntegrations } from '../services/externalIntegrations';
import { logger } from '../services/logger';

interface PlaidLinkProps {
  userId: string;
  onSuccess: () => void;
}

export const PlaidLink: React.FC<PlaidLinkProps> = ({ userId, onSuccess }) => {
  const [linkToken, setLinkToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchToken = async () => {
      const token = await externalIntegrations.createLinkToken(userId);
      setLinkToken(token);
    };
    fetchToken();
  }, [userId]);

  const handleSuccess = useCallback(async (publicToken: string) => {
    const success = await externalIntegrations.exchangePublicToken(publicToken);
    if (success) {
      logger.info('Plaid account connected successfully');
      onSuccess();
    }
  }, [onSuccess]);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: handleSuccess,
  });

  return (
    <button
      onClick={() => open()}
      disabled={!ready}
      className="w-full py-3 bg-aura-sage text-white rounded-xl font-medium hover:bg-opacity-90 transition-all disabled:opacity-50"
    >
      Connect Bank Account
    </button>
  );
};
