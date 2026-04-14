import React, { useEffect, useState } from 'react';
import { db, collection, query, orderBy, onSnapshot, OperationType, handleFirestoreError } from '../firebase';
import { motion } from 'motion/react';

interface Photo {
  id: string;
  userId: string;
  userName: string;
  imageUrl: string;
  prompt: string;
  createdAt: any;
}

export default function HomeScreen() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'photos'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photoData: Photo[] = [];
      snapshot.forEach((doc) => {
        photoData.push({ id: doc.id, ...doc.data() } as Photo);
      });
      setPhotos(photoData);
      setLoading(loading && false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'photos');
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="pb-20 pt-4 px-4 space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Feed</h1>
      {photos.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          No photos yet. Be the first to upload!
        </div>
      ) : (
        <div className="space-y-8">
          {photos.map((photo) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
            >
              <div className="p-4 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                  {photo.userName?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{photo.userName || 'Anonymous'}</p>
                  <p className="text-xs text-gray-500">
                    {photo.createdAt?.toDate().toLocaleDateString()}
                  </p>
                </div>
              </div>
              <img
                src={photo.imageUrl}
                alt={photo.prompt}
                className="w-full aspect-square object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-4">
                <p className="text-sm text-gray-800 italic">"{photo.prompt}"</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
