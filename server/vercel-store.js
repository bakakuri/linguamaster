// Vercel-only persistence. The token is injected server-side by the private store.
export function makeBlobStore(namespace) {
  if (!['preview','production','development'].includes(namespace)) throw Error('Invalid storage namespace');
  const path = key => 'linguamaster-v20/'+namespace+'/accounts/'+key+'.json';
  return {
    async read(key) {
      const { get } = await import('@vercel/blob');
      const result = await get(path(key),{access:'private',useCache:false});
      if (!result) return null;
      if (result.statusCode !== 200 || !result.stream || !result.blob.etag) throw Error('Invalid storage response');
      return { value:await new Response(result.stream).json(), revision:result.blob.etag };
    },
    async write(key,value,revision) {
      const { put } = await import('@vercel/blob');
      try {
        await put(path(key),JSON.stringify(value),{
          access:'private',addRandomSuffix:false,contentType:'application/json',
          allowOverwrite:revision!==null,...(revision!==null?{ifMatch:revision}:{})
        });
        return true;
      } catch(error) {
        if(error?.name==='BlobPreconditionFailedError') return false;
        // A concurrent create can fail with an SDK version-specific error.
        const current=await this.read(key);
        if(current && current.revision!==revision) return false;
        throw error;
      }
    }
  };
}
