import React from 'react';
import { UserProfile } from '../types';
import { AVATARS } from '../constants';
import Button from '../components/Button';
import { soundService } from '../services/soundService';
import { Lock, Check } from 'lucide-react';

interface ShopProps {
  profile: UserProfile;
  onPurchase: (avatarId: string, cost: number) => void;
  onEquip: (avatarId: string) => void;
}

const Shop: React.FC<ShopProps> = ({ profile, onPurchase, onEquip }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Avatar Shop</h2>
        <p className="text-slate-400">Spend your stars to unlock new looks!</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {AVATARS.map((avatar) => {
          const isUnlocked = profile.unlockedAvatars.includes(avatar.id);
          const isEquipped = profile.avatarId === avatar.id;
          const canAfford = profile.stars >= avatar.cost;

          return (
            <div 
              key={avatar.id} 
              className={`bg-slate-800 rounded-3xl p-6 border flex flex-col items-center relative transition-transform hover:scale-105 ${isEquipped ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-slate-700'}`}
            >
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-4 ${avatar.color} shadow-lg`}>
                {avatar.emoji}
              </div>
              <h3 className="font-bold text-lg mb-4">{avatar.name}</h3>
              
              <div className="mt-auto w-full">
                {isUnlocked ? (
                  isEquipped ? (
                    <Button fullWidth disabled variant="ghost" className="text-indigo-300">
                      <Check className="w-4 h-4 mr-2" /> Equipped
                    </Button>
                  ) : (
                    <Button fullWidth onClick={() => onEquip(avatar.id)} variant="secondary">
                      Equip
                    </Button>
                  )
                ) : (
                  <Button 
                    fullWidth 
                    onClick={() => {
                        if(canAfford) {
                            soundService.playPurchase();
                            onPurchase(avatar.id, avatar.cost);
                        }
                    }} 
                    disabled={!canAfford}
                    variant={canAfford ? 'primary' : 'secondary'}
                  >
                    {canAfford ? (
                      <span className="flex items-center justify-center">Buy {avatar.cost} ⭐</span>
                    ) : (
                      <span className="flex items-center justify-center text-slate-400"><Lock className="w-4 h-4 mr-2" /> {avatar.cost} ⭐</span>
                    )}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Shop;