// Public-address handoff only. API credentials must remain on a server.
export const CONNECTED_WALLET_KEY='ovela.connected-wallet.v1';
export function prepareWalletHoldings({address,walletId},storage){
 const record={version:1,address,walletId,chain:'solana:mainnet',network:'solana',connectedAt:new Date().toISOString(),holdings:{status:'not-configured',source:'coingecko',balances:null,request:{method:'GET',path:'/onchain/wallets/'+encodeURIComponent(address)+'/balances',query:{networks:'solana',page:1,per_page:100}}}};
 try{storage?.setItem(CONNECTED_WALLET_KEY,JSON.stringify(record));}catch{}
 return record;
}
export function clearWalletHoldings(storage){try{storage?.removeItem(CONNECTED_WALLET_KEY);}catch{}}
