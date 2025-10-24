
import axios from 'axios';
import {  z } from 'zod';
import type { SearchType } from '../types';
// import  {object,string,number,parse} from 'valibot'
// import type { InferOutput } from 'valibot'
import { useMemo, useState } from 'react';

// type Guards = {
// function isWeatherResponse(weather:unknown):weather is Weather {
//     return(
//         Boolean(weather) &&
//         typeof weather === 'object' &&
//         typeof (weather as Weather).name === 'string' &&
//         typeof (weather as Weather).main.temp === 'number' &&
//         typeof (weather as Weather).main.temp_min === 'number' &&
//         typeof (weather as Weather).main.temp_max === 'number'
//     )
// }

const Weather= z.object({
    name: z.string(),
    main: z.object({
        temp: z.number(),
        temp_min: z.number(),
        temp_max: z.number()
    })
});

export type Weather=z.infer<typeof Weather>;

// valibot

// const WeatherSchema=object({
//     name:string(),
//     main:object({
//         temp:number(),
//         temp_min:number(),
//         temp_max:number()
//     })
// });


// type Weather=InferOutput<typeof WeatherSchema>;
const initialState:Weather={
    name:'',
    main:{
        temp:0,
        temp_min:0,
        temp_max:0
    }
}
export default function useWeather() {
    const [weather, setWeather] = useState<Weather>(initialState);
    const [loading, setLoading] = useState(false);
    const [notFound, setNotFound] = useState(false);

    const fetchWeather = async (search:SearchType) =>  {
        const appId = import.meta.env.VITE_API_KEY;
        setLoading(true);
        setWeather(initialState);
        setNotFound(false);
        try {
            const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${search.city},${search.country}&limit=1&appid=${appId}`;
            const { data: geoData } = await axios.get(geoUrl);

            if (!geoData || geoData.length === 0) {
                console.log("Clima no encontrado");
                setNotFound(true);
                return;
            }
            console.log({ geoData });

            const { lat, lon } = geoData[0];
            const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${appId}`;
            

            //type guards 
            // const result=isWeatherResponse(weatherResult);
            // if(result) {
            //  weatherResult.main.temp;
            //  weatherResult.name   
            // }

            // Zod
            const { data: weatherResult } = await axios.get(weatherUrl);
            const result= Weather.safeParse(weatherResult);
            if(result.success){
                setWeather(result.data);
            } else {
                console.log('Error de validación de datos');
                console.log(result.error);
            }   
            //Valibot
            // const { data: weatherResult } = await axios.get(weatherUrl);
            // const parsedWeather= parse(WeatherSchema,weatherResult);
            // // console.log(parsedWeather);
            // if(parsedWeather){
            //     console.log(parsedWeather.name);
            // }
        } catch (error) {
            console.log(error);
            
        } finally {
            setLoading(false);
        }
    }
    const hasWeatherData=useMemo(()=> weather.name,[weather]);
  return ({
    weather,
    fetchWeather,
    loading,
    notFound,
    hasWeatherData}
  )
}
