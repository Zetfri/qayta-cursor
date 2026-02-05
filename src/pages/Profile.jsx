import { base44 } from '../api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { 
  Leaf, 
  Award, 
  ShoppingBag,
  Droplets,
  Recycle,
  TreePine,
  Zap,
  Target,
  Star
} from "lucide-react";
import { motion } from "framer-motion";

const achievements = [
  { 
    id: 'first_purchase', 
    title: 'First Rescue', 
    description: 'Made your first sustainable purchase',
    icon: ShoppingBag,
    threshold: 1,
    field: 'total_orders'
  },
  { 
    id: 'eco_warrior_10', 
    title: 'Eco Warrior', 
    description: 'Rescued 10 products from waste',
    icon: Award,
    threshold: 10,
    field: 'total_orders'
  },
  { 
    id: 'eco_champion_50', 
    title: 'Eco Champion', 
    description: 'Rescued 50 products from waste',
    icon: TreePine,
    threshold: 50,
    field: 'total_orders'
  },
  { 
    id: 'coin_collector_100', 
    title: 'Coin Collector', 
    description: 'Earned 100 Eco Coins',
    icon: Zap,
    threshold: 100,
    field: 'eco_coins'
  },
  { 
    id: 'coin_master_500', 
    title: 'Coin Master', 
    description: 'Earned 500 Eco Coins',
    icon: Star,
    threshold: 500,
    field: 'eco_coins'
  },
  { 
    id: 'waste_warrior_10kg', 
    title: 'Waste Warrior', 
    description: 'Prevented 10kg of waste',
    icon: Recycle,
    threshold: 10,
    field: 'total_waste_prevented_kg'
  },
  { 
    id: 'carbon_saver_10kg', 
    title: 'Carbon Saver', 
    description: 'Saved 10kg of CO₂',
    icon: Droplets,
    threshold: 10,
    field: 'total_co2_saved_kg'
  }
];

export default function Profile() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <p className="text-gray-600">Please sign in to view your profile</p>
      </div>
    );
  }

  const unlockedAchievements = achievements.filter(a => 
    (user[a.field] || 0) >= a.threshold
  );
  
  const nextAchievement = achievements.find(a => 
    (user[a.field] || 0) < a.threshold
  );
  
  const progressToNext = nextAchievement 
    ? ((user[nextAchievement.field] || 0) / nextAchievement.threshold) * 100
    : 100;

  return (
    <div className="min-h-screen bg-[#f8f6f3] py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-[#4A7C59] to-[#3d6b4a] rounded-full flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.full_name}</h1>
            <p className="text-gray-600">{user.email}</p>
          </motion.div>
          
          {/* Eco Coins Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-8 bg-gradient-to-br from-[#4A7C59] to-[#3d6b4a] text-white border-0 shadow-xl">
              <CardContent className="p-8 text-center">
                <Zap className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
                <p className="text-white/80 text-sm uppercase tracking-wide mb-2">Total Eco Coins</p>
                <p className="text-6xl font-bold mb-2">{user.eco_coins || 0}</p>
                <p className="text-white/60 text-sm">Keep rescuing products to earn more!</p>
              </CardContent>
            </Card>
          </motion.div>
          
          {/* Impact Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {[
              { 
                label: "Waste Prevented", 
                value: `${(user.total_waste_prevented_kg || 0).toFixed(1)} kg`,
                icon: Recycle,
                color: "bg-green-100 text-green-600"
              },
              { 
                label: "CO₂ Saved", 
                value: `${(user.total_co2_saved_kg || 0).toFixed(1)} kg`,
                icon: Droplets,
                color: "bg-blue-100 text-blue-600"
              },
              { 
                label: "Products Rescued", 
                value: user.total_orders || 0,
                icon: ShoppingBag,
                color: "bg-purple-100 text-purple-600"
              }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-3`}>
                      <stat.icon className="w-7 h-7" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          
          {/* Next Achievement */}
          {nextAchievement && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="mb-8 border-2 border-[#4A7C59]/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Target className="w-5 h-5 text-[#4A7C59]" />
                    Next Achievement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#4A7C59]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <nextAchievement.icon className="w-6 h-6 text-[#4A7C59]" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{nextAchievement.title}</p>
                      <p className="text-sm text-gray-500">{nextAchievement.description}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium text-[#4A7C59]">
                        {user[nextAchievement.field] || 0} / {nextAchievement.threshold}
                      </span>
                    </div>
                    <Progress value={progressToNext} className="h-3" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#4A7C59]" />
                  Achievements ({unlockedAchievements.length}/{achievements.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  {achievements.map((achievement, i) => {
                    const isUnlocked = (user[achievement.field] || 0) >= achievement.threshold;
                    const AchievementIcon = achievement.icon;
                    
                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + i * 0.05 }}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          isUnlocked 
                            ? 'bg-gradient-to-br from-[#4A7C59]/10 to-amber-50 border-[#4A7C59]/30' 
                            : 'bg-gray-50 border-gray-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isUnlocked ? 'bg-[#4A7C59] text-white' : 'bg-gray-300 text-gray-500'
                          }`}>
                            <AchievementIcon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className={`font-semibold ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                                {achievement.title}
                              </p>
                              {isUnlocked && (
                                <Badge variant="outline" className="bg-[#4A7C59] text-white border-0 text-xs">
                                  ✓
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">{achievement.description}</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          {/* Environmental Impact Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-8 text-center"
          >
            <Card className="bg-gradient-to-br from-[#4A7C59]/5 to-transparent border-[#4A7C59]/20">
              <CardContent className="p-8">
                <TreePine className="w-12 h-12 text-[#4A7C59] mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Your Environmental Impact</h3>
                <p className="text-gray-600 mb-4">
                  By choosing SaveMore, you've made a real difference!
                </p>
                <div className="flex justify-center gap-8 text-sm text-gray-600">
                  <div>
                    <p className="text-2xl font-bold text-[#4A7C59]">{((user.total_waste_prevented_kg || 0) / 365 * 12).toFixed(0)}</p>
                    <p>Meals saved from waste</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#4A7C59]">{((user.total_co2_saved_kg || 0) / 6).toFixed(0)}</p>
                    <p>Miles not driven</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#4A7C59]">{((user.total_waste_prevented_kg || 0) * 1.5).toFixed(0)}</p>
                    <p>Liters of water saved</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}