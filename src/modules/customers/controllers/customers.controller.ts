import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateCustomerDto } from '../dtos/create-customer.dto';
import { UpdateCustomerDto } from '../dtos/update-customer.dto';
import { CustomersService } from '../services/customers.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { CustomerGuard } from 'src/modules/auth/guards/customer.guard';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  create(@Request() req: any, @Body() createCustomerDto: CreateCustomerDto) {
    const userId = req.user.id;
    return this.customersService.create(createCustomerDto, userId);
  }

  @Get()
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':id')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }
  //
  @Get('userId/:id')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  findOneByUserId(@Param('id') id: string) {
    return this.customersService.findByUserId(id);
  }

  @Patch(':id')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    return this.customersService.update(id, updateCustomerDto);
  }

  @Delete(':id')
  @Roles('customer', 'admin')
  @UseGuards(JwtAuthGuard, CustomerGuard, AdminGuard)
  remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }
}
