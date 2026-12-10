import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Computer } from '../interfaces/computer-interface';

@Injectable({
  providedIn: 'root',
})

export class ComputerService {
    http: HttpClient = inject(HttpClient);
    baseUrl: string = environment.apiUrl + 'computers';

    getAllComputers() : Observable<Computer[]> {
        return this.http.get<Computer[]>(`${this.baseUrl}`);
    }

    getFeaturedComputers() : Observable<Computer[]> { 
        return this.http.get<Computer[]>(`${this.baseUrl}/featured`);
    }

    getComputerById(id: number) : Observable<Computer> {
        return this.http.get<Computer>(`${this.baseUrl}/${id}`);
    }

    deleteComputer(id: number) : Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    createComputer(computer: Computer) : Observable<Computer> { 
        return this.http.post<Computer>(`${this.baseUrl}`, computer);
    }

    updateComputer(id: string, computer: Computer) : Observable<Computer> { 
        var obj = {
            name: computer.name,
            description: computer.description,
            category: computer.category,
            price: computer.price,
            stock: computer.stock,
            imageUrl: computer.imageUrl,
            cpu: computer.cpu,
            gpu: computer.gpu,
            ram: computer.ram,
            storage: computer.storage,
            os: computer.os,
            weight: computer.weight,
            dimensions: computer.dimensions
        }
        return this.http.put<Computer>(`${this.baseUrl}/${id}`, obj);
    }
}
