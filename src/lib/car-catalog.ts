/** Lista de carros por categoria usada na personalização. */
export const CAR_CATALOG: Record<string, Record<string, string[]>> = {
    'Caminhonete': {
      Toyota:['Hilux','Hilux SW4'], Ford:['Ranger','Ranger Raptor','Maverick','F-1000','F-150','F-250','F-350','Courier'],
      Chevrolet:['S10','Montana','Silverado','D20','C10'], Fiat:['Toro','Strada','Titano','Fiorino'],

      Volkswagen:['Amarok','Saveiro'], Ram:['Rampage','1500','2500','3500'], Nissan:['Frontier','NP300'],
      Mitsubishi:['L200 Triton','L200 Outdoor'], Renault:['Oroch','Duster Oroch'], Peugeot:['Hoggar','Partner Rapid'],
      GWM:['Poer','Poer P30'], Kia:['Bongo'], Troller:['T4'], Outra:['Outro modelo']
    },
    'SUV': {
      Toyota:['SW4','Corolla Cross','RAV4','Yaris Cross','Land Cruiser Prado','bZ4X'],
      Jeep:['Compass','Renegade','Commander','Wrangler','Grand Cherokee','Cherokee','Avenger'],
      Honda:['HR-V','CR-V','ZR-V','WR-V','Passport','Pilot'], Hyundai:['Creta','Tucson','Santa Fe','Palisade','Kona'],
      Volkswagen:['T-Cross','Taos','Tiguan','Nivus','ID.4','Touareg'],
      Chevrolet:['Tracker','Equinox','Trailblazer','Blazer','Captiva','Spin'],
      Ford:['EcoSport','Territory','Bronco Sport','Edge','Escape','Explorer'],
      Fiat:['Pulse','Fastback'], Renault:['Duster','Captur','Kardian','Koleos'],
      Peugeot:['2008','3008','5008'], Citroën:['C3 Aircross','C4 Cactus','Aircross'],
      Nissan:['Kicks','Kicks Play','X-Trail','Qashqai','Murano'],
      Mitsubishi:['Outlander','Eclipse Cross','Pajero Sport','Pajero TR4','ASX'],
      Kia:['Sportage','Sorento','Seltos','Niro','Carnival'],
      'Caoa Chery':['Tiggo 2','Tiggo 3X','Tiggo 5X','Tiggo 7','Tiggo 8'],
      BYD:['Song Plus','Song Pro','Yuan Plus','Yuan Pro','Tan','Seal U'],
      GWM:['Haval H6','Haval H6 GT','Haval H9','Tank 300','Ora 03'],
      BMW:['X1','X2','X3','X4','X5','X6','X7','iX1','iX3'],
      Audi:['Q3','Q3 Sportback','Q5','Q5 Sportback','Q7','Q8','Q8 e-tron'],
      Mercedes:['GLA','GLB','GLC','GLE','GLS','Classe G','EQA','EQB','EQE SUV'],
      Volvo:['XC40','EX30','XC60','XC90','C40','EX40','EX90'],
      Porsche:['Macan','Cayenne','Cayenne Coupé','Macan Electric'],
      'Land Rover':['Evoque','Discovery Sport','Discovery','Defender','Range Rover Velar','Range Rover Sport','Range Rover'],
      Subaru:['Forester','XV','Crosstrek','Outback'], Mini:['Countryman','Aceman'], Outra:['Outro modelo']
    },
    'Sedã': {
      Toyota:['Corolla','Camry','Yaris Sedan','Prius'], Honda:['Civic','City','Accord'],
      Chevrolet:['Onix Plus','Cruze','Monza'], Volkswagen:['Virtus','Jetta','Passat','Voyage','Santana'],
      Fiat:['Cronos','Grand Siena','Linea','Prêmio'], Hyundai:['HB20S','Elantra','Azera','Sonata'],
      Ford:['Ka Sedan','Fiesta Sedan','Focus Sedan','Fusion','Escort'], Renault:['Logan','Fluence','Symbol'],
      Peugeot:['408','508','301'], Citroën:['C4 Lounge','C5 X'],
      Nissan:['Sentra','Versa','Altima','Máxima'], Mitsubishi:['Lancer','Galant'],
      Kia:['Cerato','K5','Optima'], BYD:['King','Seal','Han'],
      BMW:['Série 2 Gran Coupé','Série 3','Série 5','Série 7','i4','i5','i7'],
      Audi:['A3 Sedan','A4','A5 Sportback','A6','A7','A8','e-tron GT'],
      Mercedes:['Classe A Sedan','Classe C','Classe E','Classe S','CLA','CLS','EQE','EQS'],
      Volvo:['S60','S90'], Lexus:['ES','IS','LS'], Porsche:['Taycan','Panamera'], Outra:['Outro modelo']
    },
    'Hatch': {
      Volkswagen:['Gol','Polo','Polo Track','Golf','Fox','Up!','Brasília','GTS','ID.3'],
      Chevrolet:['Onix','Celta','Corsa','Astra Hatch','Cruze Sport6','Kadett','Chevette'],
      Fiat:['Argo','Uno','Mobi','Palio','Punto','Bravo','147'], Honda:['Fit','City Hatch','Civic Hatch'],
      Hyundai:['HB20','i30','Veloster'], Ford:['Ka','New Fiesta','Fiesta','Focus Hatch','Escort XR3'],
      Renault:['Kwid','Sandero','Clio','Twingo','Megane Hatch'], Peugeot:['208','207','206','307 Hatch','308','106'],
      Citroën:['C3','C3 Urban Trail','C4','DS3'], Toyota:['Yaris Hatch','Etios Hatch','Corolla Hatch'],
      Nissan:['March','Micra','Leaf'], Kia:['Picanto','Rio','Soul','Stonic'], Mini:['Cooper','Cooper S','One','John Cooper Works'],
      BYD:['Dolphin','Dolphin Mini'], GWM:['Ora 03'], Audi:['A1','A3 Sportback','RS3 Sportback'],
      BMW:['Série 1','Série 2 Gran Coupé'], Mercedes:['Classe A','A 200'], Outra:['Outro modelo']
    },
    'Esportivo / Coupé': {
      Ford:['Mustang','Mustang Mach-E','GT','Escort XR3'], Chevrolet:['Camaro','Corvette','Opala Coupé','Chevette'],
      Volkswagen:['SP2','Scirocco'], Fiat:['Punto T-Jet','Fastback Abarth'], Honda:['Prelude','Integra','NSX'],
      Toyota:['GR86','Supra','Celica','GT 86'], Nissan:['GT-R','Z','370Z','350Z','Silvia','240SX'],
      Subaru:['BRZ','WRX'], Mitsubishi:['Eclipse','3000GT','Lancer Evolution'], Peugeot:['RCZ'],
      BMW:['M2','M3 Coupé','M4','M8','Série 4 Coupé','Série 8 Coupé','i8'],
      Audi:['TT','TTS','RS5','R8','S5 Coupé'],
      Mercedes:['CLE Coupé','Classe C Coupé','Classe E Coupé','AMG GT','SLK','SLC'],
      Porsche:['911','718 Cayman','718 Boxster','Cayman GT4','Panamera Coupé'],
      Jaguar:['F-Type','XK'], Lexus:['RC','LC'], Alpine:['A110'], Outra:['Outro modelo']
    },
    'Conversível': {
      Porsche:['911 Cabriolet','718 Boxster','718 Spyder'], BMW:['Z4','Série 4 Cabriolet','Série 8 Cabriolet'],
      Mercedes:['Classe C Cabriolet','Classe E Cabriolet','SL','SLK','SLC'], Ford:['Mustang Convertible'],
      Mini:['Cooper Cabrio','Cooper S Cabrio'], Mazda:['MX-5 Miata'],
      Chevrolet:['Camaro Conversível','Corvette Convertible'], Audi:['A3 Cabriolet','A5 Cabriolet','TT Roadster'],
      Fiat:['500C'], Volkswagen:['Beetle Cabriolet'], Jaguar:['F-Type Convertible'], Lexus:['LC Convertible'], Outra:['Outro modelo']
    }
}
