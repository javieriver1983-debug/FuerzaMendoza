import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { uploadVideo } from './lib/uploadVideo';
import { createRecord } from './lib/createRecord';

export function UploadRecord({ onUploadSubmit }: { onUploadSubmit: () => void }) {
  const [exercises, setExercises] = useState<any[]>([]);
  const [selectedExercise, setSelectedExercise] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cargar ejercicios desde la base de datos para el selector
  useEffect(() => {
    supabase.from('exercises').select('*').then(({ data }) => {
      if (data) {
        setExercises(data);
        if (data.length > 0) setSelectedExercise(data[0].id);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedExercise || !weight || !reps) return;
    
    try {
      setIsSubmitting(true);
      
      // 1. Subir video
      const video_url = await uploadVideo(file);
      
      // 2. Crear record
      await createRecord({
        exercise_id: selectedExercise,
        weight: Number(weight),
        reps: Number(reps),
        video_url
      });

      alert('Récord enviado con éxito (pendiente de validación)');
      onUploadSubmit(); // Retorna a la pantalla principal
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="h-full overflow-y-auto pt-20 pb-24 px-4 max-w-md mx-auto text-white">
      <h2 className="text-2xl font-bold mb-6 italic uppercase tracking-tighter">Subir Récord</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-2 text-sm uppercase tracking-widest text-primary font-bold">Video (MP4)</label>
          <input 
            type="file" 
            accept="video/mp4"
            onChange={e => setFile(e.target.files?.[0] || null)}
            className="w-full p-3 bg-surface-container-low rounded-xl"
            required
          />
        </div>

        <div>
          <label className="block mb-2 text-sm uppercase tracking-widest text-primary font-bold">Ejercicio</label>
          <select 
            value={selectedExercise}
            onChange={e => setSelectedExercise(e.target.value)}
            className="w-full p-3 bg-surface-container-low rounded-xl"
            required
          >
            {exercises.map(ex => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 text-sm uppercase tracking-widest text-primary font-bold">Peso (kg)</label>
            <input 
              type="number" 
              value={weight}
              onChange={e => setWeight(e.target.value)}
              className="w-full p-3 bg-surface-container-low rounded-xl"
              required
            />
          </div>
          <div>
            <label className="block mb-2 text-sm uppercase tracking-widest text-primary font-bold">Reps</label>
            <input 
              type="number" 
              value={reps}
              onChange={e => setReps(e.target.value)}
              className="w-full p-3 bg-surface-container-low rounded-xl"
              required
            />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full mt-8 bg-primary text-black font-black uppercase tracking-tighter italic p-4 rounded-xl active:scale-95 transition-transform"
        >
          {isSubmitting ? 'Procesando...' : 'Enviar récord'}
        </button>
      </form>
    </main>
  );
}
